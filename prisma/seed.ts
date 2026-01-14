// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create locations
  const warehouse = await prisma.location.upsert({ 
    where: { name: 'Warehouse' }, 
    update: {}, 
    create: { name: 'Warehouse', type: 'WAREHOUSE' } 
  });
  
  await prisma.location.upsert({ 
    where: { name: 'Pharmacy Shop' }, 
    update: {}, 
    create: { name: 'Pharmacy Shop', type: 'SHOP' } 
  });
  
  // Create products in warehouse
  await prisma.product.upsert({ 
    where: { 
      sku_locationId: {
        sku: 'WH-ITEM-001',
        locationId: warehouse.id
      }
    }, 
    update: {}, 
    create: { 
      name: 'Sample Product 1', 
      sku: 'WH-ITEM-001', 
      cost: 10, 
      price: 20, 
      stock: 100, 
      locationId: warehouse.id 
    } 
  });

  console.log('Database has been seeded.');
}

main()
  .catch((e) => { 
    console.error(e); 
    process.exit(1); 
  })
  .finally(async () => { 
    await prisma.$disconnect(); 
  });
