import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import requireAdmin from '../middleware/requireAdmin';

const prisma = new PrismaClient();
const router = Router();

// public list of routes
router.get('/', async (req, res) => {
  const routes = await prisma.route.findMany();
  res.json(routes);
});

// public: get single route
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const route = await prisma.route.findUnique({ where: { id } });
  if (!route) return res.status(404).json({ error: 'Route not found' });
  res.json(route);
});

// admin-only: create a route
router.post('/', requireAdmin, async (req, res) => {
  const { origin, destination } = req.body;
  let { duration, price, schedule } = req.body;

  if (!origin || !destination) return res.status(400).json({ error: 'origin and destination required' });

  // Accept textual duration as-is (store strings like "3 Hours")
  const durationVal = duration === undefined ? undefined : duration === null ? null : String(duration);
  const parsedPrice = price !== undefined && price !== null ? Number(price) : undefined;

  if (parsedPrice === undefined || Number.isNaN(parsedPrice)) {
    return res.status(400).json({ error: 'price is required and must be a number' });
  }

  try {
    const route = await prisma.route.create({ data: { origin, destination, duration: durationVal ?? undefined, price: parsedPrice, schedule } });
    res.json(route);
  } catch (err) {
    console.error('Error creating route', err);
    res.status(500).json({ error: 'Could not create route' });
  }
});

// admin-only: update a route (partial)
router.patch('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { origin, destination } = req.body;
  let { duration, price, schedule } = req.body;

  try {
    const existing = await prisma.route.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Route not found' });

    const data: any = {};
    if (origin !== undefined) data.origin = origin;
    if (destination !== undefined) data.destination = destination;

    if (duration !== undefined) {
      data.duration = duration === null ? null : String(duration);
    }

    if (price !== undefined) {
      if (price === null) return res.status(400).json({ error: 'price cannot be null' });
      const parsed = Number(price);
      if (Number.isNaN(parsed)) return res.status(400).json({ error: 'price must be a number' });
      data.price = parsed;
    }
    if (schedule !== undefined) data.schedule = schedule;

    const updated = await prisma.route.update({ where: { id }, data });
    res.json(updated);
  } catch (err) {
    console.error('Error updating route', err);
    res.status(500).json({ error: 'Could not update route' });
  }
});

// admin-only: delete a route
router.delete('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const existing = await prisma.route.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Route not found' });

    await prisma.route.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting route', err);
    res.status(500).json({ error: 'Could not delete route' });
  }
});

export default router;
