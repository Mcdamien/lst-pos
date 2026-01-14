'use server'
// src/lib/api.ts
import { prisma } from './prisma';
import { PaymentType } from '@prisma/client';
import { generateTransferId } from './utils';

// Helper to serialize Decimal to string for Next.js Client Components
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializeDecimal(obj: unknown): any {
  if (obj === null || obj === undefined) return obj;
  
  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map(serializeDecimal);
  }

  // Handle Decimal objects
  if (typeof obj === 'object' && obj !== null) {
    const maybeDecimal = obj as Record<string, unknown>;
    if (maybeDecimal.s !== undefined && maybeDecimal.d !== undefined && maybeDecimal.e !== undefined) {
      return obj.toString();
    }
  }

  // Handle Dates
  if (obj instanceof Date) {
    return obj;
  }

  // Handle objects
  if (typeof obj === 'object' && obj !== null) {
    const newObj: Record<string, unknown> = {};
    const record = obj as Record<string, unknown>;
    for (const key in record) {
      newObj[key] = serializeDecimal(record[key]);
    }
    return newObj;
  }

  return obj;
}

// --- Warehouse API ---
export async function getWarehouseProducts() {
  const products = await prisma.product.findMany({
    where: { location: { type: 'WAREHOUSE' }, isActive: true },
    orderBy: { name: 'asc' }
  });
  return serializeDecimal(products);
}

export async function getStockReceipts() {
  const receipts = await prisma.stockReceipt.findMany({
    include: { items: { include: { product: true } } },
    orderBy: { date: 'desc' },
    take: 50
  });
  return serializeDecimal(receipts);
}

export async function createProduct(data: { name: string; sku: string; cost: number; price: number; locationId: string; }) {
  const product = await prisma.product.create({ data });
  return serializeDecimal(product);
}

export async function createStockTransfer(data: { fromLocationId: string; toLocationId: string; items: { productId: string; quantity: number; }[]; }) {
  const transferNumber = `TR-${Date.now()}`;
  const transferId = generateTransferId();
  
  return await prisma.$transaction(async (tx) => {
    // 1. Fetch products
    const products = await tx.product.findMany({
      where: { id: { in: data.items.map(i => i.productId) } }
    });

    // 2. Create StockTransfer record
    const transfer = await tx.stockTransfer.create({
      data: {
        transferNumber,
        transferId,
        fromLocationId: data.fromLocationId,
        toLocationId: data.toLocationId,
        status: 'PENDING',
        items: {
          create: data.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            return {
              productId: item.productId,
              quantity: item.quantity,
              agreedCost: product?.cost || 0,
              agreedPrice: product?.price || 0,
            };
          })
        }
      },
      include: { items: { include: { product: true } } }
    });

    // 3. Deduct inventory from source (Warehouse) immediately
    for (const item of transfer.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });
    }

    return serializeDecimal(transfer);
  }, {
    maxWait: 5000,
    timeout: 30000,
  });
}

// --- Shop Inventory API ---
export async function getWarehouseLocation() {
  return await prisma.location.findFirst({
    where: { type: 'WAREHOUSE', isActive: true }
  });
}

export async function getPharmacyLocation() {
  return await prisma.location.findFirst({
    where: { name: 'Pharmacy Shop', type: 'SHOP', isActive: true }
  });
}

export async function getLocations() {
  return await prisma.location.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' }
  });
}

export async function getShopLocations() {
  return await prisma.location.findMany({
    where: { type: 'SHOP', isActive: true }
  });
}

export async function getShopInventory(locationId: string) {
  const products = await prisma.product.findMany({
    where: { locationId, isActive: true },
    orderBy: { name: 'asc' }
  });
  return serializeDecimal(products);
}

export async function getStockTransfersForLocation(locationId: string) {
  const transfers = await prisma.stockTransfer.findMany({
    where: { toLocationId: locationId },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' }
  });
  return serializeDecimal(transfers);
}

export async function approveStockTransfer(transferId: string) {
  return await prisma.$transaction(async (tx) => {
    const transfer = await tx.stockTransfer.update({
      where: { id: transferId },
      data: { status: 'COMPLETED' },
      include: { items: { include: { product: true } }, toLocation: true }
    });

    for (const item of transfer.items) {
      // Add to destination or update existing
      const existingProduct = await tx.product.findFirst({
        where: { sku: item.product.sku, locationId: transfer.toLocationId }
      });

      if (existingProduct) {
        await tx.product.update({
          where: { id: existingProduct.id },
          data: { 
            stock: { increment: item.quantity },
            cost: item.agreedCost // Update cost too
          }
        });
      } else {
        await tx.product.create({
          data: {
            name: item.product.name,
            sku: item.product.sku,
            price: item.product.price,
            cost: item.agreedCost, // Set cost for shop product
            stock: item.quantity,
            locationId: transfer.toLocationId,
          }
        });
      }
    }
    return serializeDecimal(transfer);
  }, {
    maxWait: 5000,
    timeout: 30000,
  });
}

// --- POS Terminal API ---
export async function getSalesHistory(locationId: string) {
  const sales = await prisma.transaction.findMany({
    where: { locationId, type: 'SALE' },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  return serializeDecimal(sales);
}

export async function createSale(data: { locationId: string; items: { productId: string; quantity: number; price: number; }[]; paymentType: PaymentType; total: number; }) {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const invoiceId = `INV-${dateStr}-${randomSuffix}`;

  return await prisma.$transaction(async (tx) => {
    // Fetch products to get current cost
    const products = await tx.product.findMany({
      where: { id: { in: data.items.map(i => i.productId) } }
    });

    const sale = await tx.transaction.create({
      data: {
        invoiceId,
        type: 'SALE',
        total: data.total,
        paymentType: data.paymentType,
        locationId: data.locationId,
        items: {
          create: data.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            return {
              productId: item.productId,
              quantity: item.quantity,
              priceAtSale: item.price,
              costAtSale: product?.cost || 0
            };
          })
        }
      }
    });

    // Deduct stock
    for (const item of data.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });
    }

    return serializeDecimal(sale);
  }, {
    maxWait: 5000,
    timeout: 30000,
  });
}

// --- Dashboard API ---
export async function getGlobalDashboardStats() {
  const warehouse = await prisma.location.findFirst({ where: { type: 'WAREHOUSE' } });
  const pharmacy = await prisma.location.findFirst({ where: { name: 'Pharmacy Shop' } });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const pharmacySales = await prisma.transaction.aggregate({
    where: { 
      locationId: pharmacy?.id || '', 
      createdAt: { gte: today } 
    },
    _sum: { total: true },
    _count: true
  });

  // Calculate Profit for today
  const todayTransactions = await prisma.transaction.findMany({
    where: {
      locationId: pharmacy?.id || '',
      createdAt: { gte: today }
    },
    include: { items: true }
  });

  let pharmacyProfit = 0;
  todayTransactions.forEach(t => {
    t.items.forEach(item => {
      const price = Number(item.priceAtSale);
      const cost = Number(item.costAtSale);
      pharmacyProfit += (price - cost) * item.quantity;
    });
  });

  const warehouseLowStockItems = await prisma.product.findMany({
    where: { locationId: warehouse?.id || '', stock: { lt: 20 } },
    select: { id: true, name: true, sku: true, stock: true }
  });

  const warehouseTotalItems = await prisma.product.count({
    where: { locationId: warehouse?.id || '' }
  });

  return serializeDecimal({
    pharmacySales: Number(pharmacySales._sum.total || 0),
    pharmacyTransactions: pharmacySales._count,
    pharmacyProfit,
    warehouseLowStockCount: warehouseLowStockItems.length,
    warehouseLowStockItems,
    warehouseTotalItems
  });
}

export async function getDashboardStats(locationId: string) {
  const todaySales = await prisma.transaction.aggregate({
    where: { locationId, createdAt: { gte: new Date(new Date().setHours(0,0,0,0)) } },
    _sum: { total: true },
    _count: true
  });
  
  const lowStockItems = await prisma.product.count({
    where: { locationId, stock: { lt: 10 } }
  });

  return { 
    totalSales: Number(todaySales._sum.total || 0), 
    totalTransactions: todaySales._count, 
    lowStockItems 
  };
}

// --- Accounting API ---
export async function getJournalEntries() {
  const entries = await prisma.journalEntry.findMany({ orderBy: { date: 'desc' } });
  return serializeDecimal(entries);
}
