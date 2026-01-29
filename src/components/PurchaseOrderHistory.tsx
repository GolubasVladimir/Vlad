import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, Truck, CreditCard, XCircle, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { usePurchaseOrders, parseOrderItems } from '@/hooks/usePurchaseOrders';
import { formatPrice } from '@/lib/currency';

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30', label: 'În Așteptare' },
  processing: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', label: 'În Procesare' },
  shipped: { icon: Truck, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Expediat' },
  delivered: { icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10', label: 'Livrat' },
  paid: { icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', label: 'Plătit' },
  cancelled: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Anulat' },
};

const PurchaseOrderHistory = () => {
  const { data: orders, isLoading } = usePurchaseOrders();
  const navigate = useNavigate();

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
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full ${status.bg} flex items-center justify-center flex-shrink-0`}>
                    <StatusIcon className={`w-6 h-6 ${status.color}`} />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground">
                      Comandă #{order.id.slice(0, 8).toUpperCase()}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {itemCount} {itemCount !== 1 ? 'articole' : 'articol'} • {new Date(order.created_at).toLocaleDateString('ro-RO')}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {items.slice(0, 3).map((item, i) => (
                        <span key={i} className="text-xs bg-secondary px-2 py-1 rounded">
                          {item.name} {item.quantity > 1 && `x${item.quantity}`}
                        </span>
                      ))}
                      {items.length > 3 && (
                        <span className="text-xs bg-secondary px-2 py-1 rounded text-muted-foreground">
                          +{items.length - 3} în plus
                        </span>
                      )}
                    </div>
                    {order.tracking_number && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Tracking: {order.tracking_number}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-6">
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
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default PurchaseOrderHistory;
