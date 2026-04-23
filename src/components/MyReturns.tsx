import { motion } from 'framer-motion';
import { RotateCcw, Clock, CheckCircle, XCircle, Truck, Package, Wallet } from 'lucide-react';
import { useUserReturns, type ReturnStatus } from '@/hooks/useReturns';
import { formatPrice } from '@/lib/currency';

const statusConfig: Record<ReturnStatus, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  new: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30', label: 'Nouă' },
  in_review: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', label: 'În analiză' },
  awaiting_pickup: { icon: Truck, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Așteptare ridicare' },
  received: { icon: CheckCircle, color: 'text-cyan-600', bg: 'bg-cyan-100 dark:bg-cyan-900/30', label: 'Recepționat' },
  refunded: { icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Rambursat' },
  rejected: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Respins' },
};

const MyReturns = () => {
  const { data: returns, isLoading } = useUserReturns();

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 shadow-card p-12 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      </div>
    );
  }

  if (!returns || returns.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 shadow-card p-12 text-center">
        <RotateCcw className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
        <h3 className="text-lg font-medium text-foreground mb-2">Nu ai cereri de retur</h3>
        <p className="text-muted-foreground">
          Poți solicita retur din istoricul achizițiilor în primele 30 de zile
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <RotateCcw className="w-5 h-5" />
          Cererile mele de retur ({returns.length})
        </h2>
      </div>
      <div className="divide-y divide-border/50">
        {returns.map((r, idx) => {
          const status = statusConfig[r.status];
          const Icon = status.icon;
          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-6 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-full ${status.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-6 h-6 ${status.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-medium text-foreground">
                        {r.product_name || 'Produs returnat'}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Comanda #{r.order_id.slice(0, 8).toUpperCase()} • {new Date(r.created_at).toLocaleDateString('ro-RO')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${status.bg} ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {r.imei && (
                      <span className="px-2 py-1 rounded bg-muted text-muted-foreground font-mono">
                        IMEI: <span className="text-foreground">{r.imei}</span>
                      </span>
                    )}
                    {r.product_color && (
                      <span className="px-2 py-1 rounded bg-muted text-muted-foreground">
                        Culoare: <span className="text-foreground">{r.product_color}</span>
                      </span>
                    )}
                    {r.product_storage && (
                      <span className="px-2 py-1 rounded bg-muted text-muted-foreground">
                        Memorie: <span className="text-foreground">{r.product_storage}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground mt-2">
                    <span className="text-muted-foreground">Motiv:</span> {r.reason}
                  </p>
                  {r.description && (
                    <p className="text-sm text-muted-foreground mt-1 italic">"{r.description}"</p>
                  )}
                  {Array.isArray((r as any).images) && (r as any).images.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {((r as any).images as string[]).map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="block w-16 h-16 rounded-md overflow-hidden border border-border bg-muted hover:opacity-80 transition-opacity"
                        >
                          <img src={url} alt={`Poza retur ${i + 1}`} className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                  {r.admin_notes && (
                    <div className="mt-2 p-2 rounded bg-muted/60 text-sm">
                      <span className="text-muted-foreground">Răspuns echipă:</span> {r.admin_notes}
                    </div>
                  )}
                  {r.refund_amount && (
                    <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-2">
                      Rambursat: {formatPrice(Number(r.refund_amount))}
                    </p>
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

export default MyReturns;