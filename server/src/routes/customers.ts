import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import requireAdmin from '../middleware/requireAdmin';

const prisma = new PrismaClient();
const router = Router();

// Admin: list users
router.get('/', requireAdmin, async (req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, role: true, createdAt: true } });
  res.json(users);
});

// Admin: update user (e.g., role)
router.patch('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { role, name } = req.body;
  try {
    const user = await prisma.user.update({ where: { id }, data: { role: role ?? undefined, name: name ?? undefined } });
    res.json(user);
  } catch (e) {
    res.status(404).json({ error: 'User not found' });
  }
});

// Admin: delete user
router.delete('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.user.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    res.status(404).json({ error: 'User not found' });
  }
});

export default router;
