import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, Truck, CreditCard, XCircle, ShoppingBag, RotateCcw, Wallet, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usePurchaseOrders, parseOrderItems, type PurchaseOrder } from '@/hooks/usePurchaseOrders';
import { formatPrice } from '@/lib/currency';
import { supabase } from '@/integrations/supabase/client';
import PurchaseOrderDetailsDialog from './PurchaseOrderDetailsDialog';
import ReturnRequestDialog from './ReturnRequestDialog';
import WarrantyRequestDialog from './WarrantyRequestDialog';
import { isOrderReturnable, daysUntilReturnExpires } from '@/hooks/useReturns';

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30', label: 'În Așteptare' },
  processing: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', label: 'În Procesare' },
  shipped: { icon: Truck, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Expediat' },
  delivered: { icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10', label: 'Livrat' },
  paid: { icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', label: 'Plătit' },
  cancelled: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Anulat' },
  return_pending: { icon: RotateCcw, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30', label: 'Retur în așteptare' },
  returned: { icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Rambursat' },
};

const PurchaseOrderHistory = () => {
  const { data: orders, isLoading } = usePurchaseOrders();
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [returnOrder, setReturnOrder] = useState<PurchaseOrder | null>(null);
  const [warrantyOrder, setWarrantyOrder] = useState<PurchaseOrder | null>(null);

  const orderIds = useMemo(() => (orders ?? []).map((o) => o.id), [orders]);

  const { data: activeReturnOrderIds } = useQuery({
    queryKey: ['active-returns-by-order', orderIds],
    queryFn: async () => {
      if (orderIds.length === 0) return new Set<string>();
      const { data, error } = await supabase
        .from('returns')
        .select('order_id, status')
        .in('order_id', orderIds)
        .neq('status', 'rejected');
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.order_id));
    },
    enabled: orderIds.length > 0,
  });

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border/50">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Istoric Achiziții
          </h2>
        </div>
        <div className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border/50">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Istoric Achiziții
          </h2>
        </div>
        <div className="p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Nu ai achiziții încă</h3>
          <p className="text-muted-foreground mb-6">Răsfoiește magazinul nostru pentru oferte excelente</p>
          <Button variant="hero" onClick={() => navigate('/products')}>
            Răsfoiește Produsele
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <ShoppingBag className="w-5 h-5" />
          Istoric Achiziții
        </h2>
      </div>
      <div className="divide-y divide-border/50">
        {orders.map((order, index) => {
          const status = statusConfig[order.status] || statusConfig.pending;
          const StatusIcon = status.icon;
          const items = parseOrderItems(order.items);
          const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
          
          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-6 hover:bg-muted/30 transition-colors"
            >
              {/* Order Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full ${status.bg} flex items-center justify-center flex-shrink-0`}>
                    <StatusIcon className={`w-6 h-6 ${status.color}`} />
                  </div>
                  <div>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="font-medium text-foreground hover:text-primary hover:underline transition-colors text-left"
                    >
                      Comandă #{order.id.slice(0, 8).toUpperCase()}
                    </button>
                    <p className="text-sm text-muted-foreground">
                      {itemCount} {itemCount !== 1 ? 'articole' : 'articol'} • {new Date(order.created_at).toLocaleDateString('ro-RO')}
                    </p>
                    {order.tracking_number && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Tracking: <span className="font-medium text-foreground">{order.tracking_number}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-bold text-foreground">
                      {formatPrice(Number(order.total_amount))}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${status.bg} ${status.color}`}>
                    {status.label}
                  </span>
                </div>
              </div>

              {/* Return & warranty buttons */}
              {['delivered', 'paid', 'shipped'].includes(order.status) && (
                <div className="mb-3 pl-0 lg:pl-16 flex flex-col gap-2">
                  {isOrderReturnable(order.status, order.updated_at) && (
                    <div className="flex items-center gap-3 flex-wrap">
                      {activeReturnOrderIds?.has(order.id) ? (
                        <span className="text-xs text-muted-foreground inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted border border-border/50">
                          <RotateCcw className="w-3.5 h-3.5" />
                          Cerere de retur deja deschisă
                        </span>
                      ) : (
                        <>
                          <Button variant="outline" size="sm" onClick={() => setReturnOrder(order)} className="gap-1.5">
                            <RotateCcw className="w-3.5 h-3.5" />
                            Solicită returnare
                          </Button>
                          <span className="text-xs text-muted-foreground">
                            Mai ai {daysUntilReturnExpires(order.updated_at)} zile
                          </span>
                        </>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-3 flex-wrap">
                    <Button variant="outline" size="sm" onClick={() => setWarrantyOrder(order)} className="gap-1.5">
                      <Wrench className="w-3.5 h-3.5" />
                      Trimite în Garanție
                    </Button>
                  </div>
                </div>
              )}

              {/* Detailed Item List */}
              <div className="space-y-3 pl-0 lg:pl-16">
                {items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-3 rounded-lg bg-muted/30 border border-border/40"
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-16 h-16 rounded-md object-cover bg-background flex-shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-md bg-secondary flex items-center justify-center flex-shrink-0">
                        <Package className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-medium text-foreground truncate">
                            {item.brand ? `${item.brand} ${item.name}` : item.name}
                          </h4>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {item.storage && (
                              <span className="text-xs px-2 py-0.5 rounded bg-background border border-border/50 text-muted-foreground">
                                Memorie: <span className="text-foreground font-medium">{item.storage}</span>
                              </span>
                            )}
                            {item.color && (
                              <span className="text-xs px-2 py-0.5 rounded bg-background border border-border/50 text-muted-foreground">
                                Culoare: <span className="text-foreground font-medium">{item.color}</span>
                              </span>
                            )}
                            {item.condition && (
                              <span className="text-xs px-2 py-0.5 rounded bg-background border border-border/50 text-muted-foreground">
                                Stare: <span className="text-foreground font-medium">{item.condition}</span>
                              </span>
                            )}
                            {item.category && (
                              <span className="text-xs px-2 py-0.5 rounded bg-background border border-border/50 text-muted-foreground capitalize">
                                {item.category}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-semibold text-foreground">
                            {formatPrice(item.price)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Cantitate: {item.quantity}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
      <PurchaseOrderDetailsDialog
        order={selectedOrder}
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      />
      <ReturnRequestDialog
        order={returnOrder}
        open={!!returnOrder}
        onOpenChange={(open) => !open && setReturnOrder(null)}
      />
      <WarrantyRequestDialog
        order={warrantyOrder}
        open={!!warrantyOrder}
        onOpenChange={(open) => !open && setWarrantyOrder(null)}
      />
    </div>
  );
};

export default PurchaseOrderHistory;
