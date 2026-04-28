import { useState, useRef } from 'react';
import { Upload, X, GripVertical, Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProductImageUpload } from '@/hooks/useProductImageUpload';
import { useUpdateProduct, type Product } from '@/hooks/useProducts';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface MultiImageUploadProps {
  product: Product & { images?: string[] | null };
  onClose?: () => void;
}

const MultiImageUpload = ({ product, onClose }: MultiImageUploadProps) => {
  const allImages = [
    ...(product.image_url ? [product.image_url] : []),
    ...(product.images || []),
  ].filter((img, index, arr) => arr.indexOf(img) === index); // Remove duplicates

  const [images, setImages] = useState<string[]>(allImages);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const { uploadImage, uploading } = useProductImageUpload();
  const updateProduct = useUpdateProduct();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      try {
        const imageUrl = await uploadImage(file);
        setImages((prev) => [...prev, imageUrl]);
      } catch (error) {
        console.error('Failed to upload image:', error);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedImage);
    setImages(newImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSave = async () => {
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        image_url: images[0] || null,
        images: images.slice(1),
      });
      toast.success('Imagini actualizate!');
      onClose?.();
    } catch (error) {
      console.error('Failed to update images:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Imagini Produs</h3>
        <p className="text-xs text-muted-foreground">Trage pentru reordonare. Prima imagine este cea principală.</p>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {images.map((img, index) => (
          <div
            key={img}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={cn(
              "relative aspect-square rounded-lg overflow-hidden border-2 group cursor-move",
              index === 0 ? "border-primary" : "border-border",
              draggedIndex === index && "opacity-50"
            )}
          >
            <img
              src={img}
              alt={`Produs ${index + 1}`}
              className="w-full h-full object-contain bg-muted/30"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <GripVertical className="w-5 h-5 text-white" />
            </div>
            <button
              onClick={() => handleRemove(index)}
              className="absolute top-1 right-1 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4 text-destructive-foreground" />
            </button>
            {index === 0 && (
              <span className="absolute bottom-1 left-1 text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded">
                Principală
              </span>
            )}
          </div>
        ))}

        {/* Add Image Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary"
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
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        {onClose && (
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button
          variant="hero"
          onClick={handleSave}
          disabled={updateProduct.isPending}
        >
          {updateProduct.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Images'
          )}
        </Button>
      </div>
    </div>
  );
};

export default MultiImageUpload;
