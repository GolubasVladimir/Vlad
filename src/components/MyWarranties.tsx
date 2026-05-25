import { motion } from 'framer-motion';
import { Wrench, Clock, CheckCircle, XCircle, Truck, Package, Hammer, PackageCheck } from 'lucide-react';
import { useUserWarranties, warrantyStatusLabel, type WarrantyStatus } from '@/hooks/useWarranties';
import ReturnPhotos from '@/components/ReturnPhotos';

const statusConfig: Record<WarrantyStatus, { icon: typeof Clock; color: string; bg: string }> = {
  new: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30' },
  in_review: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  awaiting_pickup: { icon: Truck, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  received: { icon: CheckCircle, color: 'text-cyan-600', bg: 'bg-cyan-100 dark:bg-cyan-900/30' },
  in_repair: { icon: Hammer, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  repaired: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  shipped_back: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  completed: { icon: PackageCheck, color: 'text-emerald-700', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  rejected: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
};

const MyWarranties = () => {
  const { data: warranties, isLoading } = useUserWarranties();

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 shadow-card p-12 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      </div>
    );
  }

  if (!warranties || warranties.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 shadow-card p-12 text-center">
        <Wrench className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
        <h3 className="text-lg font-medium text-foreground mb-2">Nu ai cereri de garanție</h3>
        <p className="text-muted-foreground">
          Poți trimite un produs în garanție din istoricul achizițiilor
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Wrench className="w-5 h-5" />
          Garanțiile mele ({warranties.length})
        </h2>
      </div>
      <div className="divide-y divide-border/50">
        {warranties.map((w, idx) => {
          const cfg = statusConfig[w.status];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={w.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-6 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-6 h-6 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-medium text-foreground">{w.product_name || 'Produs'}</h3>
                      <p className="text-xs text-muted-foreground">
                        Comanda #{w.order_id.slice(0, 8).toUpperCase()} • {new Date(w.created_at).toLocaleDateString('ro-RO')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${cfg.bg} ${cfg.color}`}>
                      {warrantyStatusLabel[w.status]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {w.imei && <span className="px-2 py-1 rounded bg-muted text-muted-foreground font-mono">IMEI: <span className="text-foreground">{w.imei}</span></span>}
                    {w.product_color && <span className="px-2 py-1 rounded bg-muted text-muted-foreground">Culoare: <span className="text-foreground">{w.product_color}</span></span>}
                    {w.product_storage && <span className="px-2 py-1 rounded bg-muted text-muted-foreground">Memorie: <span className="text-foreground">{w.product_storage}</span></span>}
                    {w.pickup_date && <span className="px-2 py-1 rounded bg-muted text-muted-foreground">Ridicare: <span className="text-foreground">{new Date(w.pickup_date).toLocaleDateString('ro-RO')}</span></span>}
                  </div>
                  <p className="text-sm text-foreground mt-2">
                    <span className="text-muted-foreground">Motiv:</span> {w.reason}
                  </p>
                  {Array.isArray(w.images) && w.images.length > 0 && (
                    <div className="mt-3">
                      <ReturnPhotos images={w.images} size="sm" />
                    </div>
                  )}
                  {w.admin_notes && (
                    <div className="mt-2 p-2 rounded bg-muted/60 text-sm">
                      <span className="text-muted-foreground">Răspuns service:</span> {w.admin_notes}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default MyWarranties;
