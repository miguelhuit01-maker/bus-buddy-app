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
    const booking = await prisma.booking.create({
      data: {
        userId: userId ?? undefined,
        routeId,
        seats,
        // Store schedule if provided (only if the field exists in the database)
        ...(schedule && { schedule })
      }
    });
    res.json(booking);
  } catch (error: any) {
    if (error.message.includes('Unknown argument')) {
      // Fallback: create booking without schedule if the field doesn't exist
      const booking = await prisma.booking.create({
        data: {
          userId: userId ?? undefined,
          routeId,
          seats
        }
      });
      res.json(booking);
    } else {
      res.status(500).json({ error: 'Failed to create booking' });
    }
  }
});

// Admin: list bookings with user and route info
router.get('/', requireAdmin, async (_req, res) => {
  const bookings = await prisma.booking.findMany({ include: { user: true, route: true, tickets: true } });
  res.json(bookings);
});

// User: get my bookings with route info
router.get('/my', async (req, res) => {
  const userId = getUserIdFromHeader(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { route: true, tickets: true }
  });
  res.json(bookings);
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
