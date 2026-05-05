import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Package, Calendar, Hash, Truck, Mail, User, MapPin, Phone } from 'lucide-react';
import { formatPrice } from '@/lib/currency';
import { parseOrderItems, type PurchaseOrder } from '@/hooks/usePurchaseOrders';
import { useOrderUnits } from '@/hooks/useOrderUnits';
import NovaPoshtaTracking from './NovaPoshtaTracking';

interface Props {
  order: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PurchaseOrderDetailsDialog = ({ order, open, onOpenChange }: Props) => {
  if (!order) return null;
  const items = parseOrderItems(order.items);
  const { data: orderUnits = [] } = useOrderUnits(order.id);
  const imeis = orderUnits.filter((u) => u.imei).map((u) => u.imei!);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Hash className="w-5 h-5" />
            Comandă #{order.id.slice(0, 8).toUpperCase()}
          </DialogTitle>
          <DialogDescription>
            Detalii complete despre achiziția ta
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Meta info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{new Date(order.created_at).toLocaleString('ro-RO')}</span>
            </div>
            {order.customer_email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span className="truncate">{order.customer_email}</span>
              </div>
            )}
            {order.customer_name && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="w-4 h-4" />
                <span>{order.customer_name}</span>
              </div>
            )}
            {order.tracking_number && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Truck className="w-4 h-4" />
                <span>Tracking: <span className="font-medium text-foreground">{order.tracking_number}</span></span>
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Produse achiziționate</h3>
            <div className="space-y-3">
              {items.map((item, i) => {
                const batteryFee = Number((item as any).battery_fee || 0);
                const hasNewBattery = (item as any).battery_option === 'new' && batteryFee > 0;
                return (
                <div key={i} className="border border-border/50 rounded-xl p-4 bg-muted/20">
                  <div className="flex gap-4">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-24 h-24 rounded-lg object-cover bg-background flex-shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                        <Package className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground">
                        {item.brand ? `${item.brand} ${item.name}` : item.name}
                      </h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Cantitate: {item.quantity} • {formatPrice(item.price)}
                        {hasNewBattery && ` + Baterie nouă ${formatPrice(batteryFee)}`}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {item.brand && (
                          <div>
                            <span className="text-muted-foreground">Marcă</span>
                            <p className="font-medium text-foreground">{item.brand}</p>
                          </div>
                        )}
                        {item.condition && (
                          <div>
                            <span className="text-muted-foreground">Stare</span>
                            <p className="font-medium text-foreground capitalize">{item.condition}</p>
                          </div>
                        )}
                        {item.storage && (
                          <div>
                            <span className="text-muted-foreground">Stocare</span>
                            <p className="font-medium text-foreground">{item.storage}</p>
                          </div>
                        )}
                        {item.color && (
                          <div>
                            <span className="text-muted-foreground">Culoare</span>
                            <p className="font-medium text-foreground">{item.color}</p>
                          </div>
                        )}
                        {item.category && (
                          <div>
                            <span className="text-muted-foreground">Categorie</span>
                            <p className="font-medium text-foreground capitalize">{item.category}</p>
                          </div>
                        )}
                        {hasNewBattery && (
                          <div>
                            <span className="text-muted-foreground">Baterie</span>
                            <p className="font-medium text-primary">🔋 Baterie nouă (+{formatPrice(batteryFee)})</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
          </div>

          {order.tracking_number && (
            <NovaPoshtaTracking
              trackingNumber={order.tracking_number}
              recipientPhone={(order.shipping_address as any)?.phone}
            />
          )}
          </div>

          {imeis.length > 0 && (
            <div className="border border-primary/30 bg-primary/5 rounded-xl p-4">
              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <Hash className="w-4 h-4" />
                IMEI dispozitive
              </h4>
              <p className="text-xs text-muted-foreground mb-2">
                Identificator unic - util pentru garanție și retur. Nu poate fi modificat.
              </p>
              <div className="space-y-1">
                {imeis.map((imei, i) => (
                  <p key={i} className="font-mono text-sm bg-background px-3 py-2 rounded border border-border">
                    {imei}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Shipping address & phone */}
          {order.shipping_address && (
            <div className="border border-border/50 rounded-xl p-4 bg-muted/20">
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Adresă de livrare
              </h4>
              <div className="text-sm space-y-1">
                {(order.shipping_address as any).name && (
                  <p className="font-medium text-foreground">{(order.shipping_address as any).name}</p>
                )}
                {(order.shipping_address as any).address && (
                  <p>{(order.shipping_address as any).address}</p>
                )}
                <p>
                  {(order.shipping_address as any).city}
                  {(order.shipping_address as any).state && `, ${(order.shipping_address as any).state}`}
                  {(order.shipping_address as any).zip && ` ${(order.shipping_address as any).zip}`}
                </p>
                {(order.shipping_address as any).country && (
                  <p className="text-muted-foreground">{(order.shipping_address as any).country}</p>
                )}
                {(order.shipping_address as any).phone && (
                  <p className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">{(order.shipping_address as any).phone}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Total */}
          <div className="flex items-center justify-between border-t border-border/50 pt-4">
            <span className="text-lg font-semibold text-foreground">Total</span>
            <span className="text-2xl font-bold text-primary">{formatPrice(Number(order.total_amount))}</span>
          </div>

          {order.notes && (
            <div className="border-t border-border/50 pt-4">
              <h4 className="font-semibold text-foreground mb-2">Note</h4>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PurchaseOrderDetailsDialog;
