import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateSKU } from '@/lib/utils';
import * as XLSX from 'xlsx';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const notes = formData.get('notes') as string;
    const locationId = formData.get('locationId') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!locationId) {
      return NextResponse.json({ error: 'No location ID provided' }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet) as Record<string, string | number>[];

    // Expected columns: NAME, COST, PRICE, QTY
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const receiptId = `GRN-${dateStr}-${randomSuffix}`;

    const result = await prisma.$transaction(async (tx) => {
      const receipt = await tx.stockReceipt.create({
        data: {
          receiptId,
          notes: notes || null,
          date: new Date(), // Today's date for accountability
        },
      });

      // Fetch all products for this location once to avoid repeated findFirst calls
      const existingProducts = await tx.product.findMany({
        where: { locationId }
      });

      const productNameMap = new Map(existingProducts.map(p => [p.name.toLowerCase(), p]));
      const productSkuMap = new Map(existingProducts.map(p => [p.sku, p]));

      for (const row of data) {
        // Normalize keys to uppercase for robustness
        const normalizedRow: Record<string, string | number> = {};
        for (const key in row) {
          normalizedRow[key.toUpperCase().trim()] = row[key];
        }

        const name = normalizedRow['NAME'] as string;
        const cost = parseFloat(String(normalizedRow['COST'] || 0));
        const price = parseFloat(String(normalizedRow['PRICE'] || 0));
        const quantity = parseInt(String(normalizedRow['QTY'] || normalizedRow['QUANTITY'] || 0));

        if (!name || isNaN(cost) || isNaN(price) || isNaN(quantity)) {
          console.log('Skipping row due to missing/invalid data:', { name, cost, price, quantity });
          continue;
        }

        // Try to find existing product by name in this location to avoid duplicates
        let product = productNameMap.get(name.toLowerCase());

        if (product) {
          // Update existing product stock and pricing
          product = await tx.product.update({
            where: { id: product.id },
            data: {
              stock: { increment: quantity },
              cost: cost,
              price: price,
            }
          });
          // Update the map with the updated product
          productNameMap.set(name.toLowerCase(), product);
          productSkuMap.set(product.sku, product);
        } else {
          // Create new product if it doesn't exist
          let sku = generateSKU();
          
          // Basic SKU collision check using the map
          while (productSkuMap.has(sku)) {
            sku = generateSKU();
          }

          product = await tx.product.create({
            data: {
              name,
              sku,
              cost,
              price,
              stock: quantity,
              locationId,
            },
          });
          // Add to maps
          productNameMap.set(name.toLowerCase(), product);
          productSkuMap.set(product.sku, product);
        }

        await tx.stockReceiptItem.create({
          data: {
            stockReceiptId: receipt.id,
            productId: product.id,
            quantity,
            cost,
            price,
          },
        });
      }

      return receipt;
    }, {
      maxWait: 10000,
      timeout: 60000,
    });

    return NextResponse.json({ success: true, receipt: result });
  } catch (error: unknown) {
    console.error('Import error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
