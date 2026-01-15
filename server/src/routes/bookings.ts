import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import requireAdmin from '../middleware/requireAdmin';

const prisma = new PrismaClient();
const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';

function getUserIdFromHeader(req: any) {
  const auth = req.headers.authorization;
  if (!auth) return null;
  const parts = auth.split(' ');
  if (parts.length !== 2) return null;
  const token = parts[1];
  try {
    const payload: any = jwt.verify(token, JWT_SECRET);
    return payload.userId as number;
  } catch (e) {
    return null;
  }
}

// Create booking (public for authenticated or anonymous)
router.post('/', async (req, res) => {
  const userId = getUserIdFromHeader(req);
  const { routeId, seats, schedule } = req.body;
  if (!routeId || !seats) return res.status(400).json({ error: 'routeId and seats required' });

  try {
    // Check if there are enough available seats for this route and schedule
    const route = await prisma.route.findUnique({
      where: { id: routeId },
      include: {
        buses: {
          include: {
            bus: true
          }
        }
      }
    });

    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Find the bus assigned to this route and schedule
    let bus = null;
    if (route.buses && route.buses.length > 0) {
      // If multiple buses, find the one for this schedule
      bus = route.buses.find((br: any) => 
        !br.bus.schedule || 
        br.bus.schedule.split(',').map((s: string) => s.trim()).includes(schedule || '')
      );
      if (!bus) {
        bus = route.buses[0]; // Fallback to first bus
      }
      bus = bus.bus;
    }

    if (!bus) {
      return res.status(400).json({ error: 'No bus assigned to this route' });
    }

    // Calculate occupied seats for this bus, route, and schedule
    const occupiedBookings = await prisma.booking.findMany({
      where: {
        routeId,
        busId: bus.id,
        schedule: schedule || undefined,
        status: {
          in: ['confirmed', 'pending']
        }
      },
      include: {
        tickets: true
      }
    });

    const occupiedSeatsCount = occupiedBookings.reduce((total, booking) => {
      return total + (booking.tickets ? booking.tickets.length : booking.seats);
    }, 0);

    const availableSeats = bus.capacity - occupiedSeatsCount;

    if (availableSeats < seats) {
      return res.status(400).json({ 
        error: `Not enough seats available. Only ${availableSeats} seats remaining.` 
      });
    }

    const booking = await prisma.booking.create({
      data: {
        userId: userId ?? undefined,
        routeId,
        busId: bus.id,
        seats,
        schedule: schedule || undefined
      }
    });
    res.json(booking);
  } catch (error: any) {
    console.error('Booking creation error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Admin: list bookings with user and route info
router.get('/', requireAdmin, async (_req, res) => {
  const bookings = await prisma.booking.findMany({ 
    include: { 
      user: true, 
      route: true, 
      tickets: true,
      bus: true
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(bookings);
});

// Admin: get seat availability for a specific route and schedule
router.get('/availability/:routeId/:schedule?', requireAdmin, async (req, res) => {
  const routeId = Number(req.params.routeId);
  const schedule = req.params.schedule;

  try {
    const route = await prisma.route.findUnique({
      where: { id: routeId },
      include: {
        buses: {
          include: {
            bus: true
          }
        }
      }
    });

    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Find the bus assigned to this route and schedule
    let bus = null;
    if (route.buses && route.buses.length > 0) {
      bus = route.buses.find((br: any) => 
        !br.bus.schedule || 
        br.bus.schedule.split(',').map((s: string) => s.trim()).includes(schedule || '')
      );
      if (!bus) {
        bus = route.buses[0]; // Fallback to first bus
      }
      bus = bus.bus;
    }

    if (!bus) {
      return res.status(400).json({ error: 'No bus assigned to this route' });
    }

    // Calculate occupied seats for this bus, route, and schedule
    const occupiedBookings = await prisma.booking.findMany({
      where: {
        routeId,
        busId: bus.id,
        schedule: schedule || undefined,
        status: {
          in: ['confirmed', 'pending']
        }
      },
      include: {
        tickets: true
      }
    });

    const occupiedSeatsCount = occupiedBookings.reduce((total, booking) => {
      return total + (booking.tickets ? booking.tickets.length : booking.seats);
    }, 0);

    const availableSeats = bus.capacity - occupiedSeatsCount;

    res.json({
      routeId,
      schedule: schedule || 'N/A',
      busId: bus.id,
      busNumber: bus.number,
      busCapacity: bus.capacity,
      occupiedSeats: occupiedSeatsCount,
      availableSeats: availableSeats,
      totalBookings: occupiedBookings.length
    });
  } catch (error: any) {
    console.error('Availability check error:', error);
    res.status(500).json({ error: 'Failed to check availability' });
  }
});

// User: get my bookings with route info
router.get('/my', async (req, res) => {
  const userId = getUserIdFromHeader(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { route: true, tickets: true, bus: true }
  });

  // Append days (if any) for the bus-route assignment
  const enriched = await Promise.all(bookings.map(async (b: any) => {
    const br = await (prisma as any).busRoute.findFirst({ where: { busId: b.busId, routeId: b.routeId } });
    return { ...b, days: br?.days || null };
  }));

  res.json(enriched);
});

// User: cancel my own booking
router.patch('/my/:id/cancel', async (req, res) => {
  const userId = getUserIdFromHeader(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const id = Number(req.params.id);

  try {
    // Check if the booking belongs to the user
    const booking = await prisma.booking.findFirst({
      where: { id, userId }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found or not authorized' });
    }

    // Only allow cancellation of pending bookings
    if (booking.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending bookings can be cancelled' });
    }

    // Update booking status to cancelled
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: { status: 'cancelled' }
    });

    res.json(updatedBooking);
  } catch (e) {
    console.error('Error cancelling booking:', e);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

// Admin: update booking status (partial)
router.patch('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { status, seatNumbers } = req.body;

  try {
    // Fetch current booking
    const currentBooking = await prisma.booking.findUnique({ where: { id } });
    if (!currentBooking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Only allow confirmation if status is 'pending' or 'new'
    if (status === 'confirmed') {
      if (currentBooking.status === 'confirmed' || currentBooking.status === 'cancelled') {
        return res.status(400).json({ error: 'Cannot confirm a booking that is already confirmed or cancelled' });
      }
      if (currentBooking.status !== 'pending' && currentBooking.status !== 'new') {
        return res.status(400).json({ error: 'Only bookings with status "pending" or "new" can be confirmed' });
      }
    }

    // Only allow cancellation if not already cancelled or confirmed
    if (status === 'cancelled') {
      if (currentBooking.status === 'cancelled') {
        return res.status(400).json({ error: 'Booking is already cancelled' });
      }
      if (currentBooking.status === 'confirmed') {
        return res.status(400).json({ error: 'Cannot cancel a confirmed booking' });
      }
    }

    // First update the booking status
    const booking = await prisma.booking.update({
      where: { id },
      data: { status }
    });

    // If seat numbers are provided and status is confirmed, create tickets
    if (seatNumbers && Array.isArray(seatNumbers) && seatNumbers.length > 0 && status === 'confirmed') {
      // Delete existing tickets for this booking first
      await prisma.ticket.deleteMany({ where: { bookingId: id } });

      // Create new tickets for each seat
      for (const seatNumber of seatNumbers) {
        // Extract seat number (e.g., "A1" -> 1, but we'll store the full string)
        const seatNo = seatNumber; // Store the full seat identifier like "A1"

        await prisma.ticket.create({
          data: {
            bookingId: id,
            seatNo: seatNo,
            status: 'confirmed',
            issuedAt: new Date()
          }
        });
      }
    }

    // Return the updated booking with tickets
    const updatedBooking = await prisma.booking.findUnique({
      where: { id },
      include: { tickets: true }
    });

    res.json(updatedBooking);
  } catch (e) {
    console.error('Error updating booking:', e);
    res.status(404).json({ error: 'Booking not found' });
  }
});

// Admin: delete booking
router.delete('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  try {
    // First check if the booking exists
    const existingBooking = await prisma.booking.findUnique({ where: { id } });
    if (!existingBooking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Delete associated tickets first (if any)
    await prisma.ticket.deleteMany({ where: { bookingId: id } });

    // Then delete the booking
    await prisma.booking.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    console.error('Error deleting booking:', e);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

export default router;
