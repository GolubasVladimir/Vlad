import { useState, useRef } from 'react';
import { Check, X, Upload, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/lib/currency';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useUpdateProduct, type Product } from '@/hooks/useProducts';
import { useProductImageUpload } from '@/hooks/useProductImageUpload';
import { toast } from 'sonner';
import { productCategories } from '@/data/categories';

interface EditableCellProps {
  product: Product;
  field: keyof Product;
  type?: 'text' | 'number' | 'textarea' | 'select' | 'image';
  options?: { value: string; label: string }[];
}

const conditions = [
  { value: 'new', label: 'Nou' },
  { value: 'like-new', label: 'Ca Nou' },
  { value: 'used', label: 'Folosit' },
];

export const EditableCell = ({ product, field, type = 'text', options }: EditableCellProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(String(product[field] ?? ''));
  const updateProduct = useUpdateProduct();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    let updateValue: string | number | null = value;
    
    if (type === 'number') {
      updateValue = parseFloat(value) || 0;
    }
    
    if (value === '' && (field === 'storage' || field === 'color' || field === 'description')) {
      updateValue = null;
    }

    if (updateValue === product[field]) {
      setIsEditing(false);
      return;
    }

    try {
      await updateProduct.mutateAsync({ id: product.id, [field]: updateValue });
      setIsEditing(false);
    } catch {
      setValue(String(product[field] ?? ''));
    }
  };

  const handleCancel = () => {
    setValue(String(product[field] ?? ''));
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && type !== 'textarea') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (!isEditing) {
    return (
      <div
        className="cursor-pointer hover:bg-muted/50 rounded px-2 py-1 -mx-2 -my-1 transition-colors"
        onClick={() => setIsEditing(true)}
        title="Click to edit"
      >
        {type === 'number' && field === 'price' ? (
          formatPrice(Number(product[field]))
        ) : (
          String(product[field] ?? '-')
        )}
      </div>
    );
  }

  if (type === 'select') {
    const selectOptions = field === 'category' 
      ? productCategories.map(c => ({ value: c.name, label: c.label }))
      : field === 'condition'
      ? conditions
      : options || [];

    return (
      <div className="flex items-center gap-1">
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger className="h-8 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {selectOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-primary"
          onClick={handleSave}
          disabled={updateProduct.isPending}
        >
          {updateProduct.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Check className="w-4 h-4" />
          )}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-muted-foreground"
          onClick={handleCancel}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  if (type === 'textarea') {
    return (
      <div className="flex flex-col gap-2">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-[60px]"
          onKeyDown={handleKeyDown}
          autoFocus
        />
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 text-primary"
            onClick={handleSave}
            disabled={updateProduct.isPending}
          >
            {updateProduct.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4 mr-1" />
            )}
            Salvează
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 text-muted-foreground"
            onClick={handleCancel}
          >
            Anulează
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Input
        ref={inputRef}
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-8"
        autoFocus
        step={type === 'number' ? '0.01' : undefined}
      />
      <Button
        size="icon"
        variant="ghost"
        className="h-8 w-8 text-primary"
        onClick={handleSave}
        disabled={updateProduct.isPending}
      >
        {updateProduct.isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Check className="w-4 h-4" />
        )}
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="h-8 w-8 text-muted-foreground"
        onClick={handleCancel}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
};

interface EditableImageCellProps {
  product: Product;
}

export const EditableImageCell = ({ product }: EditableImageCellProps) => {
  const updateProduct = useUpdateProduct();
  const { uploadImage, uploading } = useProductImageUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imageUrl = await uploadImage(file);
      await updateProduct.mutateAsync({ id: product.id, image_url: imageUrl });
      toast.success('Imaginea a fost actualizată!');
    } catch (error) {
      console.error('Failed to upload image:', error);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center gap-2 flex-nowrap shrink-0">
      {product.image_url ? (
        <img
          src={product.image_url}
          alt={product.name}
          className="w-10 h-10 object-contain rounded"
        />
      ) : (
        <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
          <span className="text-xs text-muted-foreground">Fără</span>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button
        size="icon"
        variant="ghost"
        className="h-8 w-8"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Upload className="w-4 h-4" />
        )}
      </Button>
    </div>
  );
};
