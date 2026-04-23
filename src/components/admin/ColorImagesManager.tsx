import { useState, useRef, useMemo } from 'react';
import { Loader2, Plus, X, Palette, GripVertical, Link2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProductImageUpload } from '@/hooks/useProductImageUpload';
import {
  useProductColorImages,
  useUpsertProductColorImages,
  useDeleteProductColorImages,
} from '@/hooks/useProductColorImages';
import { useAdminProductVariants } from '@/hooks/useProductVariants';
import { colorOptions } from '@/data/devices';
import type { Product } from '@/hooks/useProducts';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ColorImagesManagerProps {
  product: Product;
}

const colorLabel = (id: string) => colorOptions.find((c) => c.id === id)?.name || id;

const ColorImagesManager = ({ product }: ColorImagesManagerProps) => {
  const { data: groups = [], isLoading } = useProductColorImages(product.id);
  const { data: variants = [] } = useAdminProductVariants(product.id);
  const { uploadImage, uploading } = useProductImageUpload();
  const upsert = useUpsertProductColorImages();
  const remove = useDeleteProductColorImages();

  // Distinct colors from variants (so admin sees the colors that actually exist)
  const availableColors = useMemo(() => {
    const set = new Set<string>();
    variants.forEach((v) => v.color && set.add(v.color));
    // Also include colors that already have a group
    groups.forEach((g) => set.add(g.color));
    return Array.from(set);
  }, [variants, groups]);

  const [selectedColor, setSelectedColor] = useState<string>('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeColor = selectedColor || availableColors[0] || '';
  const activeGroup = groups.find((g) => g.color === activeColor);
  const activeImages = activeGroup?.images || [];

  const handleImportFromUrl = async () => {
    if (!activeColor || !importUrl.trim()) return;
    try {
      new URL(importUrl.trim());
    } catch {
      toast.error('URL invalid');
      return;
    }
    setImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('import-color-images', {
        body: {
          url: importUrl.trim(),
          productId: product.id,
          color: activeColor,
        },
      });
      if (error) throw error;
      if (!data?.success || !Array.isArray(data.images) || data.images.length === 0) {
        throw new Error(data?.error || 'Nu s-au găsit imagini.');
      }
      await upsert.mutateAsync({
        product_id: product.id,
        color: activeColor,
        images: [...activeImages, ...data.images],
      });
      toast.success(`${data.count} imagini importate pentru ${colorLabel(activeColor)}`);
      setImportUrl('');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Import eșuat';
      toast.error(msg);
    } finally {
      setImporting(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeColor) return;
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const uploaded: string[] = [];
    for (const file of files) {
      try {
        const url = await uploadImage(file);
        uploaded.push(url);
      } catch (err) {
        console.error('Upload failed', err);
      }
    }

    if (uploaded.length > 0) {
      await upsert.mutateAsync({
        product_id: product.id,
        color: activeColor,
        images: [...activeImages, ...uploaded],
      });
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveImage = async (idx: number) => {
    if (!activeColor) return;
    const next = activeImages.filter((_, i) => i !== idx);
    await upsert.mutateAsync({
      product_id: product.id,
      color: activeColor,
      images: next,
    });
  };

  const handleRemoveColorGroup = async () => {
    if (!activeGroup) return;
    if (!window.confirm(`Ștergi toate imaginile pentru culoarea "${colorLabel(activeColor)}"?`)) return;
    await remove.mutateAsync(activeGroup.id);
    setSelectedColor('');
  };

  const handleReorder = async (from: number, to: number) => {
    if (from === to || !activeColor) return;
    const next = [...activeImages];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    await upsert.mutateAsync({
      product_id: product.id,
      color: activeColor,
      images: next,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (availableColors.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Acest produs nu are încă variante de culoare. Adaugă mai întâi variante pentru a putea încărca imagini per culoare.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Palette className="w-4 h-4 text-muted-foreground" />
        <Select value={activeColor} onValueChange={setSelectedColor}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Alege culoarea" />
          </SelectTrigger>
          <SelectContent>
            {availableColors.map((c) => (
              <SelectItem key={c} value={c}>
                {colorLabel(c)}
                {groups.find((g) => g.color === c) && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    ({groups.find((g) => g.color === c)?.images.length} foto)
                  </span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {activeGroup && (
          <Button variant="ghost" size="sm" onClick={handleRemoveColorGroup} className="text-destructive">
            Șterge galeria
          </Button>
        )}
      </div>

      <div className="text-xs text-muted-foreground">
        Aceste imagini sunt afișate cumpărătorilor când selectează această culoare pe pagina produsului.
        {activeImages.length > 1 && ' Trage pozele pentru a le reordona — prima poză este cea principală.'}
      </div>

      {/* Import automat de pe link produs */}
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <Link2 className="w-3.5 h-3.5 text-primary" />
          Import automat poze de pe link produs (eMAG, Altex, Darwin, Amazon...)
        </div>
        <div className="flex gap-2">
          <Input
            type="url"
            placeholder="https://www.emag.ro/..."
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            disabled={importing || !activeColor}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleImportFromUrl();
              }
            }}
            className="h-9 text-sm"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleImportFromUrl}
            disabled={importing || !activeColor || !importUrl.trim()}
            className="gap-1.5 shrink-0"
          >
            {importing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Importă
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Lipiți linkul către pagina produsului în culoarea „{colorLabel(activeColor)}". Pozele vor fi descărcate, salvate și adăugate automat.
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {activeImages.map((img, idx) => (
          <div
            key={img + idx}
            draggable
            onDragStart={(e) => {
              setDragIndex(idx);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (overIndex !== idx) setOverIndex(idx);
            }}
            onDragLeave={() => {
              if (overIndex === idx) setOverIndex(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragIndex !== null) handleReorder(dragIndex, idx);
              setDragIndex(null);
              setOverIndex(null);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setOverIndex(null);
            }}
            className={cn(
              'relative aspect-square rounded-lg overflow-hidden border-2 border-border group cursor-move transition-all',
              dragIndex === idx && 'opacity-40 scale-95',
              overIndex === idx && dragIndex !== idx && 'border-primary ring-2 ring-primary/40'
            )}
          >
            {idx === 0 && (
              <span className="absolute top-1 left-1 z-10 bg-primary text-primary-foreground text-[10px] font-medium px-1.5 py-0.5 rounded">
                Principală
              </span>
            )}
            <div className="absolute bottom-1 left-1 z-10 w-6 h-6 bg-background/80 backdrop-blur rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <img
              src={img}
              alt={`${activeColor} ${idx + 1}`}
              draggable={false}
              className="w-full h-full object-contain bg-muted/30 pointer-events-none"
            />
            <button
              onClick={() => handleRemoveImage(idx)}
              className="absolute top-1 right-1 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <X className="w-4 h-4 text-destructive-foreground" />
            </button>
          </div>
        ))}

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || !activeColor}
          className={cn(
            'aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors',
            'flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary disabled:opacity-50'
          )}
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <Plus className="w-6 h-6" />
              <span className="text-xs">Adaugă</span>
            </>
          )}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleUpload}
        className="hidden"
      />
    </div>
  );
};

export default ColorImagesManager;
