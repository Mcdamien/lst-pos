'use client'
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles } from 'lucide-react';
import { generateSKU } from '@/lib/utils';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  cost: z.number().min(0),
  price: z.number().min(0),
});

type ProductFormData = z.infer<typeof productSchema>;

export function ProductForm({ onSubmit }: { onSubmit: (data: ProductFormData) => void }) {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
  });

  const handleGenerateSKU = () => {
    setValue('sku', generateSKU());
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="name">Product Name</Label>
        <Input id="name" placeholder="e.g. Paracetamol 500mg" {...register('name')} />
        {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="sku">SKU</Label>
        <div className="flex space-x-2">
          <Input id="sku" placeholder="PHINXXXX" {...register('sku')} className="flex-1" />
          <Button type="button" variant="outline" size="icon" onClick={handleGenerateSKU} title="Generate SKU">
            <Sparkles className="h-4 w-4" />
          </Button>
        </div>
        {errors.sku && <p className="text-sm text-red-500">{errors.sku.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="cost">Cost Price (GHS)</Label>
          <Input id="cost" type="number" step="0.01" {...register('cost', { valueAsNumber: true })} />
          {errors.cost && <p className="text-sm text-red-500">{errors.cost.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">Selling Price (GHS)</Label>
          <Input id="price" type="number" step="0.01" {...register('price', { valueAsNumber: true })} />
          {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
        </div>
      </div>
      <Button type="submit" className="w-full">Save Product</Button>
    </form>
  );
}
