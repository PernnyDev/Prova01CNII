import dotenv from 'dotenv';
import { tableClientFor, blobServiceClient } from './azureClient';

dotenv.config();

async function seed() {
  // Create Clients table entity
  const clients = tableClientFor('Clients');
  try {
    await clients.createEntity({ partitionKey: 'Client', rowKey: 'ViniciusRibeiro', name: 'Vinicius Ribeiro', email: 'vinicius@example.com', phone: '0000-0000' });
    console.log('Seeded ViniciusRibeiro in Clients table');
  } catch (err: any) {
    if (err.statusCode === 409) {
      console.log('Entity already exists in Clients');
    } else {
      console.error('Seed (Clients) failed', err);
    }
  }

  // Create a blob container named ViniciusRibeiro to separate professor/user resources
  try {
    const containerName = 'viniciusribeiro';
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const createResp = await containerClient.createIfNotExists();
    if (createResp.succeeded) {
      console.log(`Created blob container: ${containerName}`);
    } else {
      console.log(`Blob container already exists: ${containerName}`);
    }
  } catch (err) {
    console.error('Failed to create blob container ViniciusRibeiro', err);
  }
}

seed().catch((e) => console.error(e));
