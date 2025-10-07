import { Router } from 'express';
import multer from 'multer';
import { blobServiceClient, tableClientFor } from '../azureClient';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const upload = multer();

const tableName = 'Vehicles';

router.get('/', async (req, res) => {
  try {
    const client = tableClientFor(tableName);
    const entities = [] as any[];
    for await (const e of client.listEntities()) entities.push(e);
    res.json(entities);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

router.post('/', upload.single('photo'), async (req, res) => {
  try {
    const { brand, model, year, plate, price } = req.body;
    const id = uuidv4();

    let imageUrl = '';
    if (req.file) {
      const containerClient = blobServiceClient.getContainerClient('vehicle-images');
      await containerClient.createIfNotExists();
      const blobName = `${id}.jpg`;
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.uploadData(req.file.buffer, { blobHTTPHeaders: { blobContentType: req.file.mimetype } });
      imageUrl = blockBlobClient.url;
    }

    const client = tableClientFor(tableName);
    const entity = {
      partitionKey: 'Vehicle',
      rowKey: id,
      brand,
      model,
      year,
      plate,
      price,
      imageUrl,
      available: true
    } as any;
    await client.createEntity(entity);
    res.json(entity);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// Update vehicle (allow changing fields and replacing image)
router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    let existing
    try { existing = await client.getEntity('Vehicle', id) } catch (e) { return res.status(404).json({ error: 'not found' }) }

    // handle new image upload
    if (req.file) {
      const containerClient = blobServiceClient.getContainerClient('vehicle-images');
      await containerClient.createIfNotExists();
      const blobName = `${id}.jpg`;
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.uploadData(req.file.buffer, { blobHTTPHeaders: { blobContentType: req.file.mimetype } });
      (existing as any).imageUrl = blockBlobClient.url;
    }

    const updates = req.body;
    const entityToUpdate: any = { partitionKey: existing.partitionKey || 'Vehicle', rowKey: existing.rowKey };
    for (const k of Object.keys(existing)) {
      if (['partitionKey','rowKey','_response'].includes(k)) continue;
      entityToUpdate[k] = (existing as any)[k];
    }
    Object.assign(entityToUpdate, updates);
    await client.updateEntity(entityToUpdate, 'Merge');
    res.json(entityToUpdate);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
})

// Delete vehicle (and its blob)
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    let existing;
    try { existing = await client.getEntity('Vehicle', id) } catch (e) { return res.status(404).json({ error: 'not found' }) }
    // delete blob if exists
    try {
      const containerClient = blobServiceClient.getContainerClient('vehicle-images');
      const blobName = `${id}.jpg`;
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.deleteIfExists();
    } catch (e) {
      console.warn('failed to delete blob', e);
    }
    await client.deleteEntity('Vehicle', id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
})

export default router;
