import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCreateProduct, type CreateProductData } from '@/hooks/useProducts';
import { productCategories, getCategoryLabel } from '@/data/categories';

const productSchema = z.object({
  name: z.string().min(1, 'Numele produsului este obligatoriu').max(100),
  brand: z.string().min(1, 'Marca este obligatorie').max(50),
  category: z.string().min(1, 'Categoria este obligatorie'),
  condition: z.string().min(1, 'Starea este obligatorie'),
  storage: z.string().optional(),
  color: z.string().optional(),
  price: z.coerce.number().min(0.01, 'Prețul trebuie să fie mai mare ca 0'),
  description: z.string().max(500).optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

const conditionLabels: Record<string, string> = {
  'new': 'Nou',
  'like-new': 'Ca Nou',
  'used': 'Folosit',
};
const conditions = ['new', 'like-new', 'used'];
const colors = [
  { value: 'Negru', label: 'Negru' },
  { value: 'Alb', label: 'Alb' },
  { value: 'Argintiu', label: 'Argintiu' },
  { value: 'Auriu', label: 'Auriu' },
  { value: 'Roz Auriu', label: 'Roz Auriu' },
  { value: 'Albastru', label: 'Albastru' },
  { value: 'Roșu', label: 'Roșu' },
  { value: 'Verde', label: 'Verde' },
  { value: 'Violet', label: 'Violet' },
  { value: 'Gri Spațial', label: 'Gri Spațial' },
  { value: 'Midnight', label: 'Midnight' },
  { value: 'Starlight', label: 'Starlight' },
  { value: 'Altă culoare', label: 'Altă culoare' },
];

const ProductForm = () => {
  const [open, setOpen] = useState(false);
  const createProduct = useCreateProduct();

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      brand: '',
      category: '',
      condition: 'new',
      storage: '',
      color: '',
      price: 0,
      description: '',
    },
  });

  const onSubmit = async (data: ProductFormData) => {
    const productData: CreateProductData = {
      name: data.name,
      brand: data.brand,
      category: data.category,
      condition: data.condition,
      price: data.price,
      storage: data.storage || undefined,
      color: data.color || undefined,
      description: data.description || undefined,
    };

    await createProduct.mutateAsync(productData);
    form.reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="hero">
          <Plus className="w-4 h-4 mr-2" />
          Adaugă Produs
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adaugă Produs Nou</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nume Produs</FormLabel>
                  <FormControl>
                    <Input placeholder="iPhone 15 Pro Max" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Input placeholder="Apple" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categorie</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectează categoria" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {productCategories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="condition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stare</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectează starea" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {conditions.map((cond) => (
                          <SelectItem key={cond} value={cond}>
                            {conditionLabels[cond]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preț (MDL)</FormLabel>
                    <FormControl>
                      <Input type="number" step="1" min="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="storage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stocare (opțional)</FormLabel>
                    <FormControl>
                      <Input placeholder="256GB" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Culoare (opțional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectează culoarea" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {colors.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            {color.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descriere (opțional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descriere scurtă a produsului..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Anulează
              </Button>
              <Button
                type="submit"
                variant="hero"
                disabled={createProduct.isPending}
              >
                {createProduct.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Adaugă Produs
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductForm;
