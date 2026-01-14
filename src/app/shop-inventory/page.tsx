'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getShopInventory, getStockTransfersForLocation, approveStockTransfer, getPharmacyLocation } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function ShopInventoryPage() {
  const queryClient = useQueryClient();

  const { data: pharmacy, isLoading: pharmacyLoading } = useQuery({
    queryKey: ['pharmacyLocation'],
    queryFn: () => getPharmacyLocation()
  });

  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['shopInventory', pharmacy?.id],
    queryFn: () => getShopInventory(pharmacy!.id),
    enabled: !!pharmacy,
  });

  const { data: transfers, isLoading: transfersLoading } = useQuery({
    queryKey: ['stockTransfers', pharmacy?.id],
    queryFn: () => getStockTransfersForLocation(pharmacy!.id),
    enabled: !!pharmacy,
  });

  const approveMutation = useMutation({
    mutationFn: approveStockTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shopInventory'] });
      queryClient.invalidateQueries({ queryKey: ['stockTransfers'] });
    },
    onError: (error: Error) => {
      alert('Approval failed: ' + error.message);
    }
  });

  const pendingCount = transfers?.filter(t => t.status === 'PENDING').length || 0;

  if (pharmacyLoading) return <div className="p-6 text-center">Loading Pharmacy Shop configuration...</div>;
  if (!pharmacy) return <div className="p-6 text-center text-destructive">Error: Pharmacy Shop location not found in database.</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-3xl font-bold">Shop Inventory</h1>
      
      <Tabs defaultValue="inventory">
        <TabsList>
          <TabsTrigger value="inventory">Current Stock</TabsTrigger>
          <TabsTrigger value="transfers" className="relative">
            Incoming Transfers
            {pendingCount > 0 && (
              <Badge variant="destructive" className="ml-2 px-1.5 py-0.5 text-[10px] min-w-[1.25rem] justify-center">
                {pendingCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="inventory">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productsLoading ? (
                  <TableRow><TableCell colSpan={4} className="text-center">Loading...</TableCell></TableRow>
                ) : products && products.length > 0 ? products.map(p => (
                  <TableRow key={p.id}>
                    <TableCell>{p.sku}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{formatCurrency(p.price)}</TableCell>
                    <TableCell>{p.stock}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                      No items in shop inventory. Please approve incoming transfers.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
        
        <TabsContent value="transfers">
          <div className="space-y-4">
            {transfersLoading ? (
              <p>Loading transfers...</p>
            ) : transfers && transfers.length > 0 ? transfers.map(transfer => (
              <Card key={transfer.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{transfer.transferNumber}</CardTitle>
                    <p className="text-sm text-muted-foreground" suppressHydrationWarning>{new Date(transfer.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge variant={transfer.status === 'COMPLETED' ? 'default' : 'outline'}>
                    {transfer.status}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Quantity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transfer.items.map(item => (
                        <TableRow key={item.id}>
                          <TableCell>{item.product.name}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {transfer.status === 'PENDING' && (
                    <Button 
                      className="mt-4 w-full" 
                      onClick={() => approveMutation.mutate(transfer.id)}
                      disabled={approveMutation.isPending}
                    >
                      {approveMutation.isPending ? 'Approving...' : 'Approve and Add to Inventory'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )) : (
              <Card className="p-10 text-center text-muted-foreground">
                No incoming transfers found.
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
