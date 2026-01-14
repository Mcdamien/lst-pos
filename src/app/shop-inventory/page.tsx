'use client'
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { getWarehouseProducts, createProduct, createStockTransfer, getWarehouseLocation, getPharmacyLocation, getStockReceipts } from '@/lib/api';
import { Plus, Truck, Upload, FileDown, History, Package } from 'lucide-react';
import { ProductForm } from '@/components/forms/product-form';
import { formatCurrency } from '@/lib/utils';
import * as XLSX from 'xlsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ReceiptItem {
  id: string;
  product: { name: string; sku: string };
  quantity: number;
  cost: number;
  price: number;
}

interface Receipt {
  id: string;
  receiptId: string;
  date: string;
  notes?: string;
  items: ReceiptItem[];
}

export default function WarehousePage() {
  const queryClient = useQueryClient();
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedForTransfer, setSelectedForTransfer] = useState<Record<string, number>>({});
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importNotes, setImportNotes] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  const generateTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      { NAME: '', COST: '', PRICE: '', QTY: '' }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "import_template.xlsx");
  };

  const { data: warehouse } = useQuery({
    queryKey: ['warehouseLocation'],
    queryFn: () => getWarehouseLocation()
  });

  const { data: pharmacy } = useQuery({
    queryKey: ['pharmacyLocation'],
    queryFn: () => getPharmacyLocation()
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ['warehouseProducts', warehouse?.id],
    queryFn: () => getWarehouseProducts(),
    enabled: !!warehouse
  });

  const { data: receipts } = useQuery({
    queryKey: ['stockReceipts'],
    queryFn: () => getStockReceipts(),
  });

  const handleImport = async () => {
    if (!importFile || !warehouse) return;
    setIsImporting(true);
    const formData = new FormData();
    formData.append('file', importFile);
    formData.append('notes', importNotes);
    formData.append('locationId', warehouse.id);

    try {
      const res = await fetch('/api/inventory/import', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ['warehouseProducts'] });
        queryClient.invalidateQueries({ queryKey: ['stockReceipts'] });
        setIsImportOpen(false);
        setImportFile(null);
        setImportNotes('');
      } else {
        const err = await res.json();
        alert('Import failed: ' + err.error);
      }
    } catch {
      alert('Import failed');
    } finally {
      setIsImporting(false);
    }
  };

  const createProductMutation = useMutation({ 
    mutationFn: createProduct, 
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['warehouseProducts'] }); 
      setIsAddProductOpen(false);
    },
    onError: (error: Error) => {
      alert('Failed to create product: ' + error.message);
    }
  });

  const createTransferMutation = useMutation({ 
    mutationFn: createStockTransfer, 
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['warehouseProducts'] }); 
      queryClient.invalidateQueries({ queryKey: ['shopInventory'] }); 
      setIsTransferOpen(false); 
      setSelectedForTransfer({});
    },
    onError: (error: Error) => {
      alert('Transfer failed: ' + error.message);
    }
  });

  const handleTransfer = () => {
    if (!warehouse || !pharmacy) return;
    const items = Object.entries(selectedForTransfer)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ productId: id, quantity: qty }));

    if (items.length === 0) return;

    createTransferMutation.mutate({
      fromLocationId: warehouse.id,
      toLocationId: pharmacy.id,
      items
    });
  };

  if (!warehouse) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">Warehouse Inventory</h1>
        <p>Loading warehouse configuration...</p>
      </div>
    );
  }

  const selectedCount = Object.keys(selectedForTransfer).length;

  const isAllSelected = products && products.length > 0 && products.every((p: { id: string }) => !!selectedForTransfer[p.id]);

  const toggleAll = () => {
    if (isAllSelected) {
      setSelectedForTransfer({});
    } else if (products) {
      const next: Record<string, number> = {};
      // Explicitly type the parameter 'p' in the forEach function
      products.forEach((p: { id: string; stock: number }) => {
        if (p.stock > 0) {
          next[p.id] = 1;
        }
      });
      setSelectedForTransfer(next);
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-center">
        <h1 className="text-2xl md:text-3xl font-bold text-center md:text-left">Warehouse Management</h1>
        <div className="space-y-2 md:space-x-2 mt-4 md:mt-0">
          <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="w-full md:w-auto">
                <Upload className="mr-2 h-4 w-4"/>Import Goods
              </Button>
            </DialogTrigger>
            <DialogContent hideClose>
              <DialogHeader>
                <DialogTitle className="flex flex-col md:flex-row justify-between items-center">
                  Import Goods from Excel
                  <Button variant="outline" size="sm" onClick={generateTemplate} className="mt-2 md:mt-0">
                    <FileDown className="mr-2 h-4 w-4"/> Sample Template
                  </Button>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Excel File (.xlsx, .xls)</label>
                  <input 
                    type="file" 
                    accept=".xlsx, .xls" 
                    className="w-full border p-2 rounded"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <textarea 
                    className="w-full border p-2 rounded"
                    rows={3}
                    value={importNotes}
                    onChange={(e) => setImportNotes(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleImport} 
                  disabled={!importFile || isImporting}
                >
                  {isImporting ? 'Processing...' : 'Upload & Process'}
                </Button>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost" className="w-full">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4"/>Add Product</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
              <ProductForm onSubmit={(data) => createProductMutation.mutate({ ...data, locationId: warehouse.id })} />
            </DialogContent>
          </Dialog>
          <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={selectedCount === 0}>
                <Truck className="mr-2 h-4 w-4"/>Transfer Stock ({selectedCount})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl" hideClose>
              <DialogHeader>
                <DialogTitle className="flex justify-between items-center">
                  Transfer Selected Items
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      const next = { ...selectedForTransfer };
                      Object.keys(next).forEach(id => {
                        const p = products?.find((prod: { id: string; stock: number }) => prod.id === id);
                        if (p) next[id] = p.stock;
                      });
                      setSelectedForTransfer(next);
                    }}
                  >
                    Set All to Max
                  </Button>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-sm text-gray-500">
                  Select quantities to transfer from {warehouse.name} to {pharmacy?.name || 'Pharmacy'}.
                </p>
                <div className="max-h-60 overflow-y-auto border rounded-md p-2">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Available</TableHead>
                        <TableHead className="w-24">Transfer Qty</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.keys(selectedForTransfer).map(id => {
                        const product = products?.find((p: { id: string; name: string; stock: number }) => p.id === id);
                        if (!product) return null;
                        return (
                          <TableRow key={id}>
                            <TableCell className="py-2">{product.name}</TableCell>
                            <TableCell className="py-2">{product.stock}</TableCell>
                            <TableCell className="py-2">
                              <input 
                                type="number" 
                                className="w-24 border rounded px-2 py-1"
                                min="0"
                                max={product.stock}
                                value={selectedForTransfer[id] || ''}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value);
                                  setSelectedForTransfer(prev => ({
                                    ...prev,
                                    [id]: isNaN(val) ? 0 : val
                                  }));
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleTransfer}
                  disabled={!pharmacy || createTransferMutation.isPending || Object.values(selectedForTransfer).some(q => q <= 0)}
                >
                  {createTransferMutation.isPending ? 'Transferring...' : 'Confirm Transfer'}
                </Button>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost" className="w-full">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="w-full">
        <TabsList>
          <TabsTrigger value="inventory" className="flex items-center">
            <Package className="mr-2 h-4 w-4" /> Current Inventory
          </TabsTrigger>
          <TabsTrigger value="receipts" className="flex items-center">
            <History className="mr-2 h-4 w-4" /> Receipt History (GRN)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <input 
                      type="checkbox" 
                      checked={!!isAllSelected} 
                      onChange={toggleAll}
                      className="cursor-pointer"
                    />
                  </TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>
                ) : products?.map((p: { id: string; stock: number; sku: string; name: string; cost: number; price: number }) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <input 
                        type="checkbox" 
                        checked={!!selectedForTransfer[p.id]} 
                        onChange={(e) => setSelectedForTransfer(prev => {
                          const next = { ...prev };
                          if (e.target.checked) {
                            next[p.id] = 1;
                          } else {
                            delete next[p.id];
                          }
                          return next;
                        })} 
                        className="cursor-pointer"
                      />
                    </TableCell>
                    <TableCell>{p.sku}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{formatCurrency(p.cost)}</TableCell>
                    <TableCell>{formatCurrency(p.price)}</TableCell>
                    <TableCell>{p.stock}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="receipts" className="space-y-4">
          <div className="grid gap-4">
            {receipts?.map((receipt: Receipt) => (
              <Card key={receipt.id} className="p-4 cursor-pointer hover:bg-muted/50" onClick={() => setSelectedReceipt(receipt)}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold text-lg">{receipt.receiptId}</p>
                    <p className="text-sm text-muted-foreground" suppressHydrationWarning>{new Date(receipt.date).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{receipt.items.length} items received</p>
                    <p className="text-xs text-muted-foreground italic">{receipt.notes || 'No notes'}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Dialog open={!!selectedReceipt} onOpenChange={(open) => !open && setSelectedReceipt(null)}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Goods Received Note - {selectedReceipt?.receiptId}</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="flex justify-between text-sm">
                  <p><strong>Date:</strong> {selectedReceipt && new Date(selectedReceipt.date).toLocaleString()}</p>
                  <p><strong>Total Items:</strong> {selectedReceipt?.items.length}</p>
                </div>
                <div className="max-h-96 overflow-auto border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Cost</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedReceipt?.items.map((item: ReceiptItem) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.product.name}</TableCell>
                          <TableCell className="font-mono text-xs">{item.product.sku}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.cost)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {selectedReceipt?.notes && (
                  <div className="p-3 bg-muted rounded-md text-sm">
                    <strong>Notes:</strong> {selectedReceipt.notes}
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => window.print()}>Print GRN</Button>
                <Button onClick={() => setSelectedReceipt(null)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
