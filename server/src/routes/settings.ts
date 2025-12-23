import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import requireAdmin from '../middleware/requireAdmin';

const prisma = new PrismaClient();
const router = Router();

// Public: list settings (non-sensitive)
router.get('/', async (_req, res) => {
  const settings = await prisma.setting.findMany();
  res.json(settings);
});

// Admin: create or update a setting
router.post('/', requireAdmin, async (req, res) => {
  const { key, value } = req.body;
  if (!key) return res.status(400).json({ error: 'key required' });
  const s = await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  res.json(s);
});

// Admin: delete setting
router.delete('/:key', requireAdmin, async (req, res) => {
  const key = req.params.key;
  try {
    await prisma.setting.delete({ where: { key } });
    res.json({ success: true });
  } catch (e) {
    res.status(404).json({ error: 'Setting not found' });
  }
});

// Public: get platform statistics
router.get('/stats', async (_req, res) => {
  try {
    // Get routes count
    const routesCount = await prisma.route.count();

    // Get users count (happy travelers)
    const usersCount = await prisma.user.count();

    // Get average rating from settings (default to 4.8 if not set)
    const ratingSetting = await prisma.setting.findUnique({ where: { key: 'average_rating' } });
    const averageRating = ratingSetting ? parseFloat(ratingSetting.value) : 4.8;

    res.json({
      routes: routesCount,
      happyTravelers: usersCount,
      rating: averageRating
    });
  } catch (err) {
    console.error('Error fetching statistics', err);
    res.status(500).json({ error: 'Could not fetch statistics' });
  }
});

export default router;
