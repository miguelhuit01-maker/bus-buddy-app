import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import requireAdmin from '../middleware/requireAdmin';

const prisma = new PrismaClient();
const router = Router();

// public list of buses with available seats and assigned routes
router.get('/', async (_req, res) => {
  const buses = await prisma.bus.findMany();
  const bookings = await prisma.booking.findMany({
    where: {
      status: {
        in: ['confirmed', 'pending']
      }
    }
  });
  
  // Get capacity settings for all buses
  const capacitySettings = await prisma.setting.findMany({
    where: {
      key: {
        startsWith: 'bus_'
      }
    }
  });
  
  // Create a map of bus capacities
  const capacityMap = new Map();
  capacitySettings.forEach((setting: { key: string; value: string }) => {
    const busId = setting.key.split('_')[1];
    capacityMap.set(parseInt(busId), parseInt(setting.value));
  });
  
  // For each bus, fetch assigned routes
  const busesWithSeats = await Promise.all(buses.map(async (bus) => {
    // Get capacity for this specific bus, default to 50 if not set
    const capacity = capacityMap.get(bus.id) || 50;

    // fetch assigned routes from DB
    const assigned = await (prisma as any).busRoute.findMany({ where: { busId: bus.id }, include: { route: true } });
    const assignedRouteIds = assigned.map((a: any) => a.routeId);

    // Calculate bookings for this specific bus based on route assignments
    const bookingsForThisBus = bookings.filter(booking => assignedRouteIds.includes(booking.routeId));

    const totalBookedSeats = bookingsForThisBus.reduce((sum: number, booking: any) => sum + booking.seats, 0);
    const availableSeats = Math.max(0, capacity - totalBookedSeats);

    return {
      id: bus.id,
      number: bus.number,
      name: bus.name,
      capacity,
      availableSeats,
      totalBookedSeats,
      routes: assigned.map((a: any) => ({ ...a.route, days: a.days }))
    };
  }));
  
  res.json(busesWithSeats);
});

// admin-only: create a bus
router.post('/', requireAdmin, async (req, res) => {
  const { number, name, capacity } = req.body;
  if (!number || !name) return res.status(400).json({ error: 'number and name required' });
  try {
    // Store capacity in a separate settings table for now since schema doesn't have it yet
    const bus = await prisma.bus.create({ 
      data: { 
        number: String(number), 
        name: String(name)
      } 
    });

    // Assign routes automatically (system will decide) unless explicit routeIds provided
    const existingRoutes = await prisma.route.findMany();
    // Check if caller supplied explicit routeIds
    const explicitRouteIds = (req.body?.routeIds && Array.isArray(req.body.routeIds)) ? req.body.routeIds : null;

    if (explicitRouteIds) {
      await (prisma as any).busRoute.createMany({ data: explicitRouteIds.map((rid: number) => ({ busId: bus.id, routeId: rid })) });
    } else if (existingRoutes.length > 0) {
      // Simple round-robin assignment: assign a single route per bus based on bus id
      const idx = (bus.id - 1) % existingRoutes.length;
      const routeToAssign = existingRoutes[idx];
      await (prisma as any).busRoute.createMany({ data: [{ busId: bus.id, routeId: routeToAssign.id }] });
    }

    // Store capacity in settings table linked to bus
    if (capacity) {
      await prisma.setting.create({
        data: {
          key: `bus_${bus.id}_capacity`,
          value: String(capacity)
        }
      });
    }

    // Return bus with assigned routes
    const assigned = await (prisma as any).busRoute.findMany({ where: { busId: bus.id }, include: { route: true } });
    res.json({ id: bus.id, number: bus.number, name: bus.name, routes: assigned.map((a: any) => ({ ...a.route, days: a.days })) });
  } catch (err) {
    console.error('Error creating bus', err);
    res.status(500).json({ error: 'Could not create bus' });
  }
});

// admin-only: update bus
router.patch('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { number, name, capacity, routeIds, routeAssignments } = req.body;
  try {
    const existing = await prisma.bus.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Bus not found' });

    // Update bus basic info
    const updated = await prisma.bus.update({ 
      where: { id }, 
      data: { 
        number: number !== undefined ? String(number) : existing.number, 
        name: name !== undefined ? String(name) : existing.name 
      } 
    });

    // Update capacity if provided
    if (capacity !== undefined) {
      // Check if capacity setting already exists
      const existingCapacity = await prisma.setting.findUnique({
        where: { key: `bus_${id}_capacity` }
      });

      if (existingCapacity) {
        // Update existing capacity setting
        await prisma.setting.update({
          where: { key: `bus_${id}_capacity` },
          data: { value: String(capacity) }
        });
      } else {
        // Create new capacity setting
        await prisma.setting.create({
          data: {
            key: `bus_${id}_capacity`,
            value: String(capacity)
          }
        });
      }
    }

    // If explicit routeAssignments provided, update assignments with days
    if (Array.isArray(routeAssignments)) {
      await (prisma as any).busRoute.deleteMany({ where: { busId: id } });
      const data = routeAssignments.map((ra: { id: number; days: string }) => ({ busId: id, routeId: ra.id, days: ra.days }));
      if (data.length) await (prisma as any).busRoute.createMany({ data });
    } else if (Array.isArray(routeIds)) {
      await (prisma as any).busRoute.deleteMany({ where: { busId: id } });
      const data = routeIds.map((rid: number) => ({ busId: id, routeId: rid }));
      if (data.length) await (prisma as any).busRoute.createMany({ data });
    }

    // Return updated bus with routes
    const assigned = await (prisma as any).busRoute.findMany({ where: { busId: id }, include: { route: true } });
    res.json({ ...updated, routes: assigned.map((a: any) => ({ ...a.route, days: a.days })) });
  } catch (err) {
    console.error('Error updating bus', err);
    res.status(500).json({ error: 'Could not update bus' });
  }
});

// admin-only: delete bus
router.delete('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const existing = await prisma.bus.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Bus not found' });

    await prisma.bus.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting bus', err);
    res.status(500).json({ error: 'Could not delete bus' });
  }
});

export default router;
