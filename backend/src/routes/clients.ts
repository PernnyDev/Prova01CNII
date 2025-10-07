import { Router } from 'express';
import { tableClientFor } from '../azureClient';

const router = Router();
const tableName = 'Clients';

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

router.post('/', async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const user = (req.body && (req.body.user || req.body.currentUser)) || (req.headers['x-user'] as string) || 'manager';
    const now = new Date().toISOString();
    const client = tableClientFor(tableName);
    const rowKey = name.replace(/\s+/g, '_');
    const entity = {
      partitionKey: 'Client',
      rowKey,
      name,
      email,
      phone
      , createdBy: user,
      createdAt: now,
      updatedBy: user,
      updatedAt: now
    } as any;
    await client.createEntity(entity);
    res.json(entity);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// Update client
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    let existing;
    try { existing = await client.getEntity('Client', id) } catch (e) { return res.status(404).json({ error: 'not found' }) }
    const updates = req.body;
    const user = (req.body && (req.body.user || req.body.currentUser)) || (req.headers['x-user'] as string) || 'manager';
    const now = new Date().toISOString();
    const entityToUpdate: any = { partitionKey: existing.partitionKey || 'Client', rowKey: existing.rowKey };
    for (const k of Object.keys(existing)) {
      if (['partitionKey','rowKey','_response'].includes(k)) continue;
      entityToUpdate[k] = (existing as any)[k];
    }
    Object.assign(entityToUpdate, updates);
    entityToUpdate.updatedBy = user;
    entityToUpdate.updatedAt = now;
    await client.updateEntity(entityToUpdate, 'Merge');
    res.json(entityToUpdate);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// Delete client
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const client = tableClientFor(tableName);
    try { await client.getEntity('Client', id) } catch (e) { return res.status(404).json({ error: 'not found' }) }
    await client.deleteEntity('Client', id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

export default router;
