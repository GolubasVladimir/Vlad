import { useState, useMemo } from 'react';
import { Plus, Trash2, Loader2, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useAdminProductVariants,
  useCreateVariant,
  useDeleteVariant,
  useUpdateVariant,
} from '@/hooks/useProductVariants';
import { formatPrice } from '@/lib/currency';
import { deviceCategories } from '@/data/devices';
import {
  getStorageOptionsForModel,
  getColorOptionsForModel,
} from '@/data/deviceSpecs';
import type { Product } from '@/hooks/useProducts';

interface Props {
  product: Product | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

// Map product.category (e.g. "smartphones") to a device category id used in devices.ts
const productCategoryToDeviceId: Record<string, string> = {
  smartphones: 'smartphones',
  tablets: 'tablets',
  laptops: 'laptops',
  gaming: 'gaming-consoles',
  audio: 'headphones',
  cameras: 'cameras',
  smartwatches: 'smartwatches',
};

const conditionOptions = [
  { value: 'new', label: 'Nou' },
  { value: 'like-new', label: 'Ca Nou' },
  { value: 'used', label: 'Folosit' },
];

const ProductVariantsManager = ({ product, open, onOpenChange }: Props) => {
  const { data: variants = [], isLoading } = useAdminProductVariants(product?.id);
  const createMut = useCreateVariant();
  const deleteMut = useDeleteVariant();
  const updateMut = useUpdateVariant();

  const [condition, setCondition] = useState('new');
  const [storage, setStorage] = useState('');
  const [color, setColor] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');

  // Resolve the matching DeviceModel for this product so storage/color
  // dropdowns only offer combinations that actually exist for the model.
  const { deviceCatId, deviceModel } = useMemo(() => {
    if (!product) return { deviceCatId: undefined, deviceModel: null };
    const catId = productCategoryToDeviceId[product.category];
    const cat = catId ? deviceCategories.find((c) => c.id === catId) : undefined;
    if (!cat) return { deviceCatId: catId, deviceModel: null };
    const brand = cat.brands.find((b) => b.name === product.brand);
    const model = brand?.models.find((m) => m.name === product.name) ?? null;
    return { deviceCatId: catId, deviceModel: model };
  }, [product]);

  const availableStorage = useMemo(
    () => getStorageOptionsForModel(deviceModel, deviceCatId),
    [deviceModel, deviceCatId],
  );
  const availableColors = useMemo(
    () => getColorOptionsForModel(deviceModel, deviceCatId),
    [deviceModel, deviceCatId],
  );

  const handleAdd = async () => {
    if (!product || !price) return;
    await createMut.mutateAsync({
      product_id: product.id,
      condition,
      storage: storage || null,
      color: color || null,
      price: Number(price),
      stock_quantity: Number(stock) || 0,
      is_active: true,
      sort_order: 0,
    });
    setStorage('');
    setColor('');
    setPrice('');
    setStock('10');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Variante: {product?.name}
          </DialogTitle>
          <DialogDescription>
            Configurează stările, memoriile, culorile și prețurile.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 bg-muted/30 rounded-xl">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Stare</label>
            <Select value={condition} onValueChange={setCondition}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {conditionOptions.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Memorie</label>
            {availableStorage.length > 0 ? (
              <Select value={storage} onValueChange={setStorage}>
                <SelectTrigger>
                  <SelectValue placeholder="Alege" />
                </SelectTrigger>
                <SelectContent>
                  {availableStorage.map((s) => (
                    <SelectItem key={s.id} value={s.size}>
                      {s.size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input placeholder="—" value={storage} onChange={(e) => setStorage(e.target.value)} />
            )}
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Culoare</label>
            <Select value={color} onValueChange={setColor}>
              <SelectTrigger>
                <SelectValue placeholder="Alege" />
              </SelectTrigger>
              <SelectContent>
                {availableColors.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Preț (MDL)</label>
            <Input type="number" placeholder="15000" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">Stoc</label>
              <Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
            </div>
            <Button onClick={handleAdd} disabled={!price || createMut.isPending} size="icon">
              {createMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : variants.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nicio variantă. Adaugă prima mai sus.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stare</TableHead>
                <TableHead>Memorie</TableHead>
                <TableHead>Culoare</TableHead>
                <TableHead>Preț</TableHead>
                <TableHead>Stoc</TableHead>
                <TableHead>Activ</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.map((v) => (
                <TableRow key={v.id}>
                  <TableCell>
                    {conditionOptions.find((c) => c.value === v.condition)?.label || v.condition}
                  </TableCell>
                  <TableCell>{v.storage || '-'}</TableCell>
                  <TableCell>{v.color || '-'}</TableCell>
                  <TableCell className="font-medium">{formatPrice(Number(v.price))}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      defaultValue={v.stock_quantity}
                      className="w-20 h-8"
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val !== v.stock_quantity) {
                          updateMut.mutate({ id: v.id, stock_quantity: val });
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant={v.is_active ? 'default' : 'outline'}
                      onClick={() => updateMut.mutate({ id: v.id, is_active: !v.is_active })}
                    >
                      {v.is_active ? 'Da' : 'Nu'}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        if (confirm('Șterge această variantă?')) deleteMut.mutate(v.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProductVariantsManager;