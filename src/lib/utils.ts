// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSKU(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();
  return `PHIN${randomDigits}`;
}

export function generateTransferId(): string {
  const randomDigits = Math.floor(100 + Math.random() * 900).toString();
  return `TRSPH${randomDigits}`;
}

export function formatCurrency(amount: number | string): string {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  return "GHS" + new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
