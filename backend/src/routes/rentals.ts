import { Router } from 'express';
import { tableClientFor } from '../azureClient';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const tableName = 'Rentals';

router.get('/', async (req, res) => {
  try {
    const client = tableClientFor(tableName);
    const entities: any[] = [];
    for await (const e of client.listEntities()) entities.push(e);
    res.json(entities);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    const entity = await client.getEntity('Rental', id);
    res.json(entity);
  } catch (err: any) {
    console.error(err);
    res.status(404).json({ error: 'not found' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { vehicleId, clientRowKey, startDate, endDate, total } = req.body;
    const id = uuidv4();
    const client = tableClientFor(tableName);
    const entity = {
      partitionKey: 'Rental',
      rowKey: id,
      vehicleId,
      clientRowKey,
      startDate,
      endDate,
      total,
      createdAt: new Date().toISOString(),
      status: 'active'
    } as any;
    await client.createEntity(entity);
    res.json(entity);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// Update rental
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    const existing = await client.getEntity('Rental', id);
    if (existing.status === 'finalized') return res.status(400).json({ error: 'rental finalized' });
    const updates = req.body;
    // normalize existing into plain object
    const entityToUpdate: any = { partitionKey: existing.partitionKey || 'Rental', rowKey: existing.rowKey };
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
});

// Delete rental
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    let existing
    try {
      existing = await client.getEntity('Rental', id);
    } catch (e) {
      return res.status(404).json({ error: 'not found' });
    }
    if ((existing as any).status === 'finalized') return res.status(400).json({ error: 'rental finalized' });
    await client.deleteEntity('Rental', id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// Finalize rental
router.post('/:id/finalize', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    const existing = await client.getEntity('Rental', id);
    if (existing.status === 'finalized') return res.status(400).json({ error: 'already finalized' });
    const entityToUpdate: any = { partitionKey: existing.partitionKey || 'Rental', rowKey: existing.rowKey };
    for (const k of Object.keys(existing)) {
      if (['partitionKey','rowKey','_response'].includes(k)) continue;
      entityToUpdate[k] = (existing as any)[k];
    }
    entityToUpdate.status = 'finalized';
    await client.updateEntity(entityToUpdate, 'Merge');
    res.json(entityToUpdate);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

export default router;
