import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRouter from './routes/auth';
import routesRouter from './routes/routes';
import bookingsRouter from './routes/bookings';
import customersRouter from './routes/customers';
import settingsRouter from './routes/settings';
import busesRouter from './routes/buses';

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Simple request logging to help debug incoming requests
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRouter);
app.use('/routes', routesRouter);
app.use('/bookings', bookingsRouter);
app.use('/customers', customersRouter);
app.use('/settings', settingsRouter);
app.use('/buses', busesRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
