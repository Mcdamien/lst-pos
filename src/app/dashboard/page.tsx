'use client'
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getGlobalDashboardStats } from '@/lib/api';
import { DollarSign, ShoppingCart, Package, AlertTriangle, Warehouse, Store } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface LowStockItem {
  id: string;
  sku: string;
  name: string;
  stock: number;
}

export default function DashboardPage() {
  const [isLowStockDialogOpen, setIsLowStockDialogOpen] = useState(false);
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['globalDashboardStats'],
    queryFn: () => getGlobalDashboardStats(),
  });

  if (isLoading) return <div className="p-6 text-center">Loading dashboard stats...</div>;
  if (error) return <div className="p-6 text-red-500 text-center">Error loading dashboard stats.</div>;

  return (
    <div className="p-6 space-y-8">
      <Dialog open={isLowStockDialogOpen} onOpenChange={setIsLowStockDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Warehouse Restock Required</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Item Name</TableHead>
                  <TableHead className="text-right">Current Stock</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats?.warehouseLowStockItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">No items currently need restocking.</TableCell>
                  </TableRow>
                ) : stats?.warehouseLowStockItems.map((item: LowStockItem) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell className="text-right font-bold text-amber-600">{item.stock}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>

      <div>
        <h1 className="text-3xl font-bold">System Overview</h1>
        <p className="text-muted-foreground">Combined performance of Warehouse and Pharmacy.</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center">
          <Store className="mr-2 h-5 w-5 text-primary" /> Pharmacy Shop Performance
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today&apos;s Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats?.pharmacySales || 0)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Daily Transactions</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pharmacyTransactions}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-600">Net Profit</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(stats?.pharmacyProfit || 0)}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center">
          <Warehouse className="mr-2 h-5 w-5 text-primary" /> Warehouse Status
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Items in Warehouse</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.warehouseTotalItems}</div>
            </CardContent>
          </Card>
          <Card 
            className="cursor-pointer hover:bg-muted/50 transition-colors" 
            onClick={() => setIsLowStockDialogOpen(true)}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-amber-600">Restock Needed (Warehouse)</CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{stats?.warehouseLowStockCount}</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
