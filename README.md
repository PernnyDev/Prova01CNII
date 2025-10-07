# Car Rental - Aplicação de Locação de Automóveis

Este repositório contém um backend em Node/Express (TypeScript) e um frontend em React (Vite + TypeScript) com integração mínima ao Azure Blob e Table Storage.

Pontos importantes:

- Storage account: stop1cn2
- Use as credenciais SAS/Connection String fornecidas para testes.

Como começar (Windows PowerShell):

1. Backend

   cd backend
   npm install
   copiar `.env.example` para `.env` e preencher com as credenciais fornecidas
   npm run dev

2. Frontend

   cd frontend
   npm install
   npm run dev

Seed:

- Para inserir o registro `ViniciusRibeiro` na tabela `Clients` execute `npm run seed` dentro da pasta `backend`.
