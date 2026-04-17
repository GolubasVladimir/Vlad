import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Calendar, Hash, Truck, FileText } from 'lucide-react';
import { formatPrice } from '@/lib/currency';
import type { Tables } from '@/integrations/supabase/types';

type SellOrder = Tables<'sell_orders'>;

interface Props {
  order: SellOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusLabel?: string;
}

const SellOrderDetailsDialog = ({ order, open, onOpenChange, statusLabel }: Props) => {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Hash className="w-5 h-5" />
            Comandă #{order.id.slice(0, 8).toUpperCase()}
          </DialogTitle>
          <DialogDescription>
            Detalii complete despre dispozitivul vândut
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{new Date(order.created_at).toLocaleString('ro-RO')}</span>
            </div>
            {statusLabel && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span>Status: <span className="font-medium text-foreground">{statusLabel}</span></span>
              </div>
            )}
            {order.tracking_number && (
              <div className="flex items-center gap-2 text-muted-foreground sm:col-span-2">
                <Truck className="w-4 h-4" />
                <span>Tracking: <span className="font-medium text-foreground">{order.tracking_number}</span></span>
              </div>
            )}
          </div>

          {/* Device */}
          <div className="border border-border/50 rounded-xl p-4 bg-muted/20">
            <h3 className="font-semibold text-foreground mb-3">
              {order.brand} {order.model}
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted-foreground">Marcă</span>
                <p className="font-medium text-foreground">{order.brand}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Stare</span>
                <p className="font-medium text-foreground capitalize">{order.condition}</p>
              </div>
              {order.storage && (
                <div>
                  <span className="text-muted-foreground">Stocare</span>
                  <p className="font-medium text-foreground">{order.storage}</p>
                </div>
              )}
              {order.color && (
                <div>
                  <span className="text-muted-foreground">Culoare</span>
                  <p className="font-medium text-foreground">{order.color}</p>
                </div>
              )}
              {order.category && (
                <div>
                  <span className="text-muted-foreground">Categorie</span>
                  <p className="font-medium text-foreground capitalize">{order.category}</p>
                </div>
              )}
            </div>
          </div>

          {/* Photos */}
          {order.images && order.images.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Poze dispozitiv</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {order.images.map((img, i) => (
                  <a
                    key={i}
                    href={img}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block aspect-square rounded-lg overflow-hidden border border-border/50 bg-muted/30 hover:opacity-90 transition-opacity"
                  >
                    <img src={img} alt={`Poză ${i + 1}`} className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="border-t border-border/50 pt-4">
              <h4 className="font-semibold text-foreground mb-2">Note</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{order.notes}</p>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between border-t border-border/50 pt-4">
            <span className="text-lg font-semibold text-foreground">Preț ofertat</span>
            <span className="text-2xl font-bold text-primary">{formatPrice(order.quoted_price)}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SellOrderDetailsDialog;
