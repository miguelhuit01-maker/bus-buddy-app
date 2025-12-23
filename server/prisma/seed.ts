import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('demo', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: { role: 'ADMIN', password: passwordHash },
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      password: passwordHash,
      role: 'ADMIN',
    },
  });

  const routes = [
    { origin: 'Virac', destination: 'San Andres', duration: 60, price: 150.0, schedule: '07:00, 12:00, 17:00' },
    { origin: 'Virac', destination: 'Bato', duration: 45, price: 120.0, schedule: '08:00, 13:00, 18:00' },
    { origin: 'Virac', destination: 'Pandan', duration: 90, price: 200.0, schedule: '06:00, 11:00, 16:00' },
  ];

  for (const r of routes) {
    const existing = await prisma.route.findFirst({ where: { origin: r.origin, destination: r.destination } });
    if (!existing) {
      await prisma.route.create({ data: r as any });
    }
  }

  // Seed some buses
  const buses = [
    { number: '12A', name: 'Downtown Express' },
    { number: '7B', name: 'Uptown Local' },
  ];

  for (const b of buses) {
    const existing = await prisma.bus.findFirst({ where: { number: b.number } });
    if (!existing) {
      await prisma.bus.create({ data: b as any });
    }
  }

  // Seed default settings if not present
  const defaults = [
    { key: 'site_name', value: 'Bus Buddy' },
    { key: 'default_currency', value: 'PHP' },
    { key: 'booking_window_days', value: '90' },
  ];

  for (const s of defaults) {
    await prisma.setting.upsert({ where: { key: s.key }, update: { value: s.value }, create: s as any });
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
