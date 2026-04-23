import { useState, useMemo } from 'react';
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
import { productCategories } from '@/data/categories';
import { deviceCategories } from '@/data/devices';
import {
  getStorageOptionsForModel,
  getColorOptionsForModel,
} from '@/data/deviceSpecs';

// Map productCategory.name -> deviceCategory.id (devices.ts uses different ids in some cases)
const productCategoryToDeviceId: Record<string, string> = {
  smartphones: 'smartphones',
  tablets: 'tablets',
  laptops: 'laptops',
  gaming: 'gaming-consoles',
  audio: 'audio',
  cameras: 'cameras',
  smartwatches: 'smartwatches',
};

const productSchema = z.object({
  brand: z.string().min(1, 'Marca este obligatorie'),
  category: z.string().min(1, 'Categoria este obligatorie'),
  name: z.string().min(1, 'Modelul este obligatoriu').max(100),
  condition: z.string().min(1, 'Starea este obligatorie'),
  storage: z.string().min(1, 'Stocarea este obligatorie'),
  color: z.string().min(1, 'Culoarea este obligatorie'),
  price: z.coerce.number().min(0.01, 'Prețul trebuie să fie mai mare ca 0'),
  description: z.string().max(500).optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

const conditionLabels: Record<string, string> = {
  new: 'Nou',
  'like-new': 'Ca Nou',
  used: 'Folosit',
};
const conditions = ['new', 'like-new', 'used'];

const ProductForm = () => {
  const [open, setOpen] = useState(false);
  const createProduct = useCreateProduct();

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      brand: '',
      category: '',
      name: '',
      condition: 'new',
      storage: '',
      color: '',
      price: 0,
      description: '',
    },
  });

  const selectedCategoryName = form.watch('category');
  const selectedBrandName = form.watch('brand');
  const selectedModelName = form.watch('name');
  const selectedDeviceCatId = productCategoryToDeviceId[selectedCategoryName];

  // Compute available brands based on selected category (or all if none)
  const availableBrands = useMemo(() => {
    const deviceCatId = productCategoryToDeviceId[selectedCategoryName];
    if (!deviceCatId) {
      // No category yet -> show all unique brands across categories
      const seen = new Set<string>();
      const brands: { id: string; name: string }[] = [];
      deviceCategories.forEach((cat) => {
        cat.brands.forEach((b) => {
          if (!seen.has(b.name)) {
            seen.add(b.name);
            brands.push({ id: b.id, name: b.name });
          }
        });
      });
      return brands.sort((a, b) => a.name.localeCompare(b.name));
    }
    const cat = deviceCategories.find((c) => c.id === deviceCatId);
    return (cat?.brands ?? [])
      .map((b) => ({ id: b.id, name: b.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedCategoryName]);

  // Compute available models based on category + brand
  const availableModels = useMemo(() => {
    const deviceCatId = productCategoryToDeviceId[selectedCategoryName];
    if (!deviceCatId || !selectedBrandName) return [];
    const cat = deviceCategories.find((c) => c.id === deviceCatId);
    if (!cat) return [];
    // Match by brand name (devices.ts has duplicate brand entries per category, e.g. apple-tablet)
    const brand = cat.brands.find((b) => b.name === selectedBrandName);
    return brand?.models ?? [];
  }, [selectedCategoryName, selectedBrandName]);

  // Resolve the actual DeviceModel object so we can filter storage/colors per model
  const selectedModel = useMemo(
    () => availableModels.find((m) => m.name === selectedModelName) ?? null,
    [availableModels, selectedModelName],
  );

  // Filtered storage / color options for the chosen model
  const availableStorage = useMemo(
    () => getStorageOptionsForModel(selectedModel, selectedDeviceCatId),
    [selectedModel, selectedDeviceCatId],
  );
  const availableColors = useMemo(
    () => getColorOptionsForModel(selectedModel, selectedDeviceCatId),
    [selectedModel, selectedDeviceCatId],
  );


  const onSubmit = async (data: ProductFormData) => {
    const productData: CreateProductData = {
      name: data.name,
      brand: data.brand,
      category: data.category,
      condition: data.condition,
      price: data.price,
      storage: data.storage,
      color: data.color,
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
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adaugă Produs Nou</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Step 1: Category */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>1. Categorie</FormLabel>
                  <Select
                    onValueChange={(val) => {
                      field.onChange(val);
                      form.setValue('brand', '');
                      form.setValue('name', '');
                    }}
                    value={field.value}
                  >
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

            {/* Step 2: Brand */}
            <FormField
              control={form.control}
              name="brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>2. Brand</FormLabel>
                  <Select
                    onValueChange={(val) => {
                      field.onChange(val);
                      form.setValue('name', '');
                    }}
                    value={field.value}
                    disabled={!selectedCategoryName}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            selectedCategoryName
                              ? 'Selectează brandul'
                              : 'Alege întâi categoria'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableBrands.map((b) => (
                        <SelectItem key={b.id} value={b.name}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Step 3: Model name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>3. Model</FormLabel>
                  <Select
                    onValueChange={(val) => {
                      field.onChange(val);
                      // Reset storage & color so old (possibly invalid) values clear
                      form.setValue('storage', '');
                      form.setValue('color', '');
                    }}
                    value={field.value}
                    disabled={!selectedBrandName || availableModels.length === 0}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            !selectedBrandName
                              ? 'Alege întâi brandul'
                              : availableModels.length === 0
                              ? 'Niciun model în lista predefinită'
                              : 'Selectează modelul'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableModels.map((m) => (
                        <SelectItem key={m.id} value={m.name}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="storage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stocare</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedModel || availableStorage.length === 0}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              !selectedModel
                                ? 'Alege întâi modelul'
                                : availableStorage.length === 0
                                ? 'Fără stocare pentru această categorie'
                                : 'Selectează stocarea'
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableStorage.map((s) => (
                          <SelectItem key={s.id} value={s.size}>
                            {s.size}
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
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Culoare</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedModel}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              !selectedModel ? 'Alege întâi modelul' : 'Selectează culoarea'
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableColors.map((c) => (
                          <SelectItem key={c.id} value={c.name}>
                            {c.name}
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
