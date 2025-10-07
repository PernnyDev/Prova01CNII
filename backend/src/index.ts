import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import vehiclesRouter from './routes/vehicles';
import clientsRouter from './routes/clients';
import rentalsRouter from './routes/rentals';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/vehicles', vehiclesRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/rentals', rentalsRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
