import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Package, X, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ImageGalleryProps {
  images: string[];
  mainImage?: string | null;
  productName: string;
  className?: string;
}

const ImageGallery = ({ images, mainImage, productName, className }: ImageGalleryProps) => {
  const allImages = [...new Set([mainImage, ...(images || [])].filter(Boolean))] as string[];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (allImages.length === 0) {
    return (
      <div className={cn("aspect-square bg-muted/30 rounded-2xl flex items-center justify-center", className)}>
        <Package className="w-24 h-24 text-muted-foreground/50" />
      </div>
    );
  }

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, allImages.length]);

  return (
    <>
      <div className={cn("space-y-4", className)}>
        {/* Main Image */}
        <div className="relative aspect-square bg-muted/30 rounded-2xl overflow-hidden group">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="w-full h-full cursor-zoom-in"
            aria-label="Mărește imaginea"
          >
            <img
              src={allImages[activeIndex]}
              alt={`${productName} - Imagine ${activeIndex + 1}`}
              className="w-full h-full object-contain p-4 transition-transform group-hover:scale-105"
            />
          </button>

          <div className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <ZoomIn className="w-4 h-4 text-foreground" />
          </div>

          {allImages.length > 1 && (
            <>
              <Button
                variant="secondary"
                size="icon"
                className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handlePrev}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handleNext}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {allImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {allImages.map((img, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all",
                  activeIndex === index
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-transparent hover:border-muted-foreground/30"
                )}
              >
                <img
                  src={img}
                  alt={`${productName} thumbnail ${index + 1}`}
                  className="w-full h-full object-contain bg-muted/30"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-[95vw] w-[95vw] sm:max-w-6xl h-[90vh] p-0 border-0 bg-background/95 backdrop-blur-md [&>button]:hidden">
          <div className="relative w-full h-full flex flex-col">
            {/* Top bar */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-background/80 to-transparent">
              <span className="text-sm font-medium text-foreground bg-background/60 backdrop-blur px-3 py-1 rounded-full">
                {activeIndex + 1} / {allImages.length}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLightboxOpen(false)}
                className="rounded-full bg-background/60 backdrop-blur hover:bg-background/80"
                aria-label="Închide"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Image */}
            <div className="flex-1 flex items-center justify-center p-4 sm:p-12 overflow-hidden">
              <img
                src={allImages[activeIndex]}
                alt={`${productName} - Imagine ${activeIndex + 1}`}
                className="max-w-full max-h-full object-contain select-none"
                draggable={false}
              />
            </div>

            {/* Nav arrows */}
            {allImages.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full h-12 w-12 shadow-lg"
                  onClick={handlePrev}
                  aria-label="Imagine anterioară"
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full h-12 w-12 shadow-lg"
                  onClick={handleNext}
                  aria-label="Imagine următoare"
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </>
            )}

            {/* Thumbnail strip */}
            {allImages.length > 1 && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background/80 to-transparent">
                <div className="flex gap-2 justify-center overflow-x-auto pb-1 max-w-full">
                  {allImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveIndex(index)}
                      className={cn(
                        "flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all bg-muted/30",
                        activeIndex === index
                          ? "border-primary ring-2 ring-primary/30 scale-105"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ImageGallery;
