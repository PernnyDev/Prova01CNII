# Backend - Car Rental

API simples em Node/Express (TypeScript) com integração ao Azure Blob e Table Storage.

Variáveis de ambiente (usar um arquivo `.env` na pasta `backend`):

- AZURE_STORAGE_CONNECTION_STRING (ou usar AZURE_BLOB_SAS_URL e AZURE_TABLE_SAS_URL)
- AZURE_BLOB_SAS_URL
- AZURE_TABLE_SAS_URL
- AZURE_STORAGE_ACCOUNT_NAME
- PORT

Scripts:

- npm run dev -> desenvolvimento
- npm run build -> compila TypeScript
- npm run start -> inicia build
- npm run seed -> insere registro inicial `ViniciusRibeiro` na tabela `Clients`
