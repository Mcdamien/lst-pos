'use client'
import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getShopInventory, createSale, getPharmacyLocation, getSalesHistory } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import { formatCurrency } from '@/lib/utils';
import { ShoppingCart, Search, Trash2, Plus, Minus, Printer, History } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface SaleItem {
  id: string;
  product: { name: string };
  quantity: number;
  priceAtSale: number;
}

interface Sale {
  id: string;
  invoiceId: string;
  createdAt: string;
  total: number;
  items: SaleItem[];
}

interface CartItemProps {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

function CartItem({ item, isLastAdded, updateQuantity, removeItem }: { 
  item: CartItemProps, 
  isLastAdded: boolean, 
  updateQuantity: (id: string, q: number) => void,
  removeItem: (id: string) => void 
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLastAdded && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isLastAdded]);

  return (
    <div className="flex items-center justify-between bg-background p-3 rounded-lg border">
      <div className="flex-1">
        <p className="font-medium text-sm">{item.name}</p>
        <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
      </div>
      <div className="flex items-center space-x-2">
        <Button 
          variant="outline" 
          size="icon" 
          className="h-7 w-7" 
          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <Input
          ref={inputRef}
          type="number"
          className="h-8 w-14 text-center px-1"
          value={item.quantity}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            updateQuantity(item.productId, isNaN(val) ? 0 : val);
          }}
          onFocus={(e) => e.target.select()}
        />
        <Button 
          variant="outline" 
          size="icon" 
          className="h-7 w-7" 
          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
        >
          <Plus className="h-3 w-3" />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-7 w-7 text-red-500" 
          onClick={() => removeItem(item.productId)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

interface Product {
  id: string;
  name: string;
  sku: string;
  price: string | number;
  stock: number;
}

export default function POSPage() {
  const { items, addItem, removeItem, updateQuantity, clearCart, getTotal } = useCartStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const { data: pharmacy } = useQuery({
    queryKey: ['pharmacyLocation'],
    queryFn: () => getPharmacyLocation()
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ['shopInventory', pharmacy?.id],
    queryFn: () => getShopInventory(pharmacy!.id),
    enabled: !!pharmacy,
  });

  const { data: salesHistory } = useQuery<Sale[]>({
    queryKey: ['salesHistory', pharmacy?.id],
    queryFn: () => getSalesHistory(pharmacy!.id),
    enabled: !!pharmacy,
  });

  const saleMutation = useMutation({
    mutationFn: createSale,
    onSuccess: () => {
      window.print();
      clearCart();
      setIsPreviewOpen(false);
    }
  });

  const filteredProducts = products?.filter((p: Product) => 
    p.name.toLowerCase().startsWith(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().startsWith(searchTerm.toLowerCase())
  );

  const handleCheckout = () => {
    if (!pharmacy || items.length === 0) return;
    setIsPreviewOpen(true);
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;
    addItem({ id: product.id, name: product.name, price: Number(product.price) });
    setLastAddedId(product.id);
  };

  const confirmCheckout = () => {
    if (!pharmacy || items.length === 0) return;
    saleMutation.mutate({
      locationId: pharmacy.id,
      items: items.map(i => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
      paymentType: 'CASH',
      total: getTotal(),
    });
  };

  if (!pharmacy) return <div className="p-6">Loading Pharmacy configuration...</div>;

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Tabs defaultValue="terminal" className="flex-1 flex flex-col min-h-0">
        <div className="bg-background border-b px-6 py-2 flex justify-between items-center shrink-0">
          <TabsList>
            <TabsTrigger value="terminal" className="flex items-center">
              <ShoppingCart className="mr-2 h-4 w-4" /> New Sale
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center">
              <History className="mr-2 h-4 w-4" /> Sales History
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="terminal" className="flex-1 m-0 p-0 overflow-hidden data-[state=active]:flex flex-col min-h-0">
          <div className="flex flex-1 overflow-hidden min-h-0">
            {/* Checkout Preview Dialog */}
            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
              <DialogContent className="max-w-2xl" hideClose>
                <DialogHeader>
                  <DialogTitle className="flex items-center">
                    <Printer className="mr-2 h-5 w-5" /> Sales Invoice Preview
                  </DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6 py-4 border-y my-4 print-content">
                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="font-bold text-lg">{pharmacy.name}</p>
                      <p className="text-muted-foreground">{pharmacy.address || 'Address not set'}</p>
                    </div>
                    <div className="text-right" suppressHydrationWarning>
                      <p><span className="font-semibold">Date:</span> {new Date().toLocaleDateString()}</p>
                      <p><span className="font-semibold">Invoice:</span> {saleMutation.data?.invoiceId || 'INV-DRAFT'}</p>
                    </div>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.productId}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.price * item.quantity)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="flex justify-end pt-4">
                    <div className="w-48 space-y-2">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>{formatCurrency(getTotal())}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <DialogFooter className="sm:justify-between">
                  <DialogClose asChild>
                    <Button variant="outline" type="button">Cancel Order</Button>
                  </DialogClose>
                  <Button 
                    type="button" 
                    onClick={confirmCheckout}
                    disabled={saleMutation.isPending}
                  >
                    {saleMutation.isPending ? 'Processing...' : 'Approve Order'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {/* Product Selection */}
            <div className="flex-1 p-6 space-y-4 border-r overflow-auto">
              <div className="flex items-center space-x-4">
                <h2 className="text-xl font-bold whitespace-nowrap">Live Item Search</h2>
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    className="pl-9" 
                    placeholder="Search products by name or SKU..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mx-auto max-w-5xl justify-items-center">
                {filteredProducts?.map(product => (
                  <Card 
                    key={product.id} 
                    className={`w-full cursor-pointer hover:border-primary transition-colors relative ${product.stock <= 0 ? 'opacity-50 grayscale' : ''}`} 
                    onClick={() => handleAddToCart(product)}
                  >
                    <CardContent className="p-4 flex flex-col items-center text-center">
                      <div className="flex flex-col items-center space-y-1 mb-2">
                        <p className="font-bold">{product.name}</p>
                        {product.stock <= 10 && product.stock > 0 && (
                          <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-600 bg-amber-50">Low Stock</Badge>
                        )}
                        {product.stock <= 0 && (
                          <Badge variant="destructive" className="text-[10px]">Out of Stock</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{product.sku}</p>
                      <p className="text-lg font-bold mt-2">{formatCurrency(product.price)}</p>
                      <p className={`text-xs mt-1 ${product.stock <= 10 ? 'text-amber-600 font-semibold' : 'text-muted-foreground'}`}>
                        Stock: {product.stock}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Cart */}
            <div className="w-96 bg-muted/30 flex flex-col overflow-hidden border-l">
              <div className="p-4 border-b bg-background shrink-0">
                <h2 className="text-xl font-bold flex items-center justify-center">
                  <ShoppingCart className="mr-2 h-5 w-5" /> Pharmacy Cashier
                </h2>
              </div>
              <div className="flex-1 overflow-auto p-4 space-y-4 min-h-0">
                {items.length === 0 ? (
                  <p className="text-center text-muted-foreground mt-10">Cart is empty</p>
                ) : items.map(item => (
                  <CartItem 
                    key={item.productId} 
                    item={item} 
                    isLastAdded={lastAddedId === item.productId}
                    updateQuantity={updateQuantity}
                    removeItem={removeItem}
                  />
                ))}
              </div>
              <div className="p-4 bg-background border-t space-y-4 shrink-0">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(getTotal())}</span>
                </div>
                <Button className="w-full h-12 text-lg" disabled={items.length === 0 || saleMutation.isPending} onClick={handleCheckout}>
                  Checkout
                </Button>
                <Button variant="outline" className="w-full" onClick={clearCart}>
                  Clear Cart
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="flex-1 p-6 overflow-auto">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Recent Sales</h2>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesHistory?.map((sale: Sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-mono font-medium">{sale.invoiceId}</TableCell>
                      <TableCell>{new Date(sale.createdAt).toLocaleString()}</TableCell>
                      <TableCell>{sale.items.length} items</TableCell>
                      <TableCell className="text-right font-bold">{formatCurrency(sale.total)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => setSelectedSale(sale)}>
                          <Printer className="mr-2 h-4 w-4" /> View Invoice
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>

          {/* View Past Invoice Dialog */}
          <Dialog open={!!selectedSale} onOpenChange={(open) => !open && setSelectedSale(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center">
                  <Printer className="mr-2 h-5 w-5" /> Sales Invoice
                </DialogTitle>
              </DialogHeader>
              
              {selectedSale && (
                <div className="space-y-6 py-4 border-y my-4 print-content">
                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="font-bold text-lg">{pharmacy.name}</p>
                      <p className="text-muted-foreground">{pharmacy.address || 'Address not set'}</p>
                    </div>
                    <div className="text-right" suppressHydrationWarning>
                      <p><span className="font-semibold">Date:</span> {new Date(selectedSale.createdAt).toLocaleDateString()}</p>
                      <p><span className="font-semibold">Invoice:</span> {selectedSale.invoiceId}</p>
                    </div>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedSale.items.map((item: SaleItem) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.product.name}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.priceAtSale)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(Number(item.priceAtSale) * item.quantity)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="flex justify-end pt-4">
                    <div className="w-48 space-y-2">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>{formatCurrency(selectedSale.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => window.print()}>Print Receipt</Button>
                <Button onClick={() => setSelectedSale(null)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
