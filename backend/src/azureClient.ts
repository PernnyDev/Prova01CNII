import dotenv from 'dotenv';
// Ensure .env is loaded early
dotenv.config();
import { TableClient } from '@azure/data-tables';
import { BlobServiceClient } from '@azure/storage-blob';

const rawConnectionString = process.env.AZURE_STORAGE_CONNECTION_STRING || '';
const rawBlobSasUrl = process.env.AZURE_BLOB_SAS_URL || '';
const rawTableSasUrl = process.env.AZURE_TABLE_SAS_URL || '';

// remove surrounding quotes if present
const clean = (s: string) => s.trim().replace(/^"|"$/g, '');
const connectionString = clean(rawConnectionString);
const blobSasUrl = clean(rawBlobSasUrl);
const tableSasUrl = clean(rawTableSasUrl);

export const blobServiceClient = (() => {
  if (blobSasUrl) {
    // blobSasUrl can be either service-level SAS (https://account.blob.core.windows.net/?sv=...)
    // or container-level. BlobServiceClient accepts the full service URL including query.
    return new BlobServiceClient(blobSasUrl);
  }
  if (connectionString) return BlobServiceClient.fromConnectionString(connectionString);
  throw new Error('No Azure Blob configuration found (set AZURE_BLOB_SAS_URL or AZURE_STORAGE_CONNECTION_STRING)');
})();

export const tableClientFor = (tableName: string) => {
  if (tableSasUrl) {
    // If tableSasUrl contains SAS query, we can pass the service URL (including query) as first arg
    // and the tableName as second arg to TableClient.
    const serviceUrl = tableSasUrl.replace(/\/+$/, '');
    return new TableClient(serviceUrl, tableName as any);
  }
  if (connectionString) return new TableClient(connectionString, tableName);
  throw new Error('No Azure Table configuration found (set AZURE_TABLE_SAS_URL or AZURE_STORAGE_CONNECTION_STRING)');
};
