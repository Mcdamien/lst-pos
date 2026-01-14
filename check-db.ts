
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const locations = await prisma.location.findMany();
  console.log('Current Locations in DB:', JSON.stringify(locations, null, 2));
  
  const warehouse = await prisma.location.findFirst({
    where: { type: 'WAREHOUSE', isActive: true }
  });
  console.log('Warehouse found:', warehouse);

  const pharmacy = await prisma.location.findFirst({
    where: { name: 'Pharmacy Shop', type: 'SHOP', isActive: true }
  });
  console.log('Pharmacy found:', pharmacy);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
