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
        <DialogContent className="max-w-[98vw] w-[98vw] sm:max-w-[95vw] h-[95vh] sm:h-[95vh] p-0 border-0 bg-background/95 backdrop-blur-md [&>button]:hidden grid grid-rows-[auto_1fr_auto] overflow-hidden">
          {/* Top bar */}
          <div className="flex items-center justify-between p-3 sm:p-4 z-10">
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

          {/* Image area */}
          <div className="relative min-h-0 w-full flex items-center justify-center px-2 sm:px-16">
            <img
              src={allImages[activeIndex]}
              alt={`${productName} - Imagine ${activeIndex + 1}`}
              className="max-w-full max-h-full w-auto h-auto object-contain select-none"
              draggable={false}
            />

            {allImages.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 rounded-full h-10 w-10 sm:h-12 sm:w-12 shadow-lg"
                  onClick={handlePrev}
                  aria-label="Imagine anterioară"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 rounded-full h-10 w-10 sm:h-12 sm:w-12 shadow-lg"
                  onClick={handleNext}
                  aria-label="Imagine următoare"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </Button>
              </>
            )}
          </div>

          {/* Thumbnail strip */}
          {allImages.length > 1 ? (
            <div className="p-3 sm:p-4">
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
          ) : (
            <div />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ImageGallery;
