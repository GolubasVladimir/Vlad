import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench, Loader2, Clock, CheckCircle, XCircle, Truck, Package, Hammer, PackageCheck, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import ReturnPhotos from '@/components/ReturnPhotos';
import {
  useAdminWarranties, useUpdateWarranty, warrantyStatusLabel,
  type WarrantyRow, type WarrantyStatus,
} from '@/hooks/useWarranties';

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

const WarrantyManagement = () => {
  const { data: warranties, isLoading } = useAdminWarranties();
  const updateWarranty = useUpdateWarranty();
  const [filter, setFilter] = useState<WarrantyStatus | 'all'>('new');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editState, setEditState] = useState<Record<string, { status: WarrantyStatus; admin_notes: string }>>({});

  const filtered = warranties?.filter((w) => filter === 'all' || w.status === filter) ?? [];

  const stats = warranties?.reduce(
    (acc, w) => { acc.total++; acc[w.status]++; return acc; },
    { total: 0, new: 0, in_review: 0, awaiting_pickup: 0, received: 0, in_repair: 0, repaired: 0, shipped_back: 0, completed: 0, rejected: 0 } as Record<string, number>
  );

  const toggleExpand = (w: WarrantyRow) => {
    if (expanded === w.id) {
      setExpanded(null);
    } else {
      setExpanded(w.id);
      if (!editState[w.id]) {
        setEditState((s) => ({ ...s, [w.id]: { status: w.status, admin_notes: w.admin_notes || '' } }));
      }
    }
  };

  const save = async (w: WarrantyRow) => {
    const e = editState[w.id];
    if (!e) return;
    try {
      const updates: Parameters<typeof updateWarranty.mutateAsync>[0] = {
        id: w.id,
        status: e.status,
        admin_notes: e.admin_notes || undefined,
      };
      if (e.status === 'received' && !w.received_at) updates.received_at = new Date().toISOString();
      if (e.status === 'completed' && !w.completed_at) updates.completed_at = new Date().toISOString();
      await updateWarranty.mutateAsync(updates);
      toast.success('Garanție actualizată');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Eroare');
    }
  };

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`p-2.5 rounded-lg border text-left transition-colors ${filter === 'all' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/50'}`}
          >
            <div className="text-xs text-muted-foreground">Toate</div>
            <div className="text-lg font-bold">{stats.total}</div>
          </button>
          {(Object.keys(statusConfig) as WarrantyStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`p-2.5 rounded-lg border text-left transition-colors ${filter === s ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/50'}`}
            >
              <div className={`text-xs ${statusConfig[s].color}`}>{warrantyStatusLabel[s]}</div>
              <div className="text-lg font-bold">{stats[s]}</div>
            </button>
          ))}
        </div>
      )}

      <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border/50">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Wrench className="w-5 h-5" /> Cereri de garanție ({filtered.length})
          </h2>
        </div>
        {isLoading ? (
          <div className="p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Wrench className="w-10 h-10 mx-auto mb-3 opacity-40" />
            Nicio cerere de garanție
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map((w, i) => {
              const cfg = statusConfig[w.status];
              const Icon = cfg.icon;
              const isOpen = expanded === w.id;
              const edit = editState[w.id] ?? { status: w.status, admin_notes: w.admin_notes || '' };
              return (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <button
                    onClick={() => toggleExpand(w)}
                    className="w-full p-4 hover:bg-muted/30 transition-colors text-left flex items-center gap-4"
                  >
                    <div className={`w-10 h-10 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{w.product_name || 'Produs'}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        Comanda #{w.order_id.slice(0, 8).toUpperCase()} • {new Date(w.created_at).toLocaleDateString('ro-RO')}
                        {w.pickup_date && ` • Ridicare: ${new Date(w.pickup_date).toLocaleDateString('ro-RO')}`}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${cfg.bg} ${cfg.color}`}>
                      {warrantyStatusLabel[w.status]}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-6 space-y-4 bg-muted/20 border-t border-border/40">
                      <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-card text-sm">
                        <div><div className="text-xs text-muted-foreground">IMEI</div><div className="font-mono text-xs">{w.imei || '-'}</div></div>
                        <div><div className="text-xs text-muted-foreground">Culoare</div><div>{w.product_color || '-'}</div></div>
                        <div><div className="text-xs text-muted-foreground">Memorie</div><div>{w.product_storage || '-'}</div></div>
                        <div><div className="text-xs text-muted-foreground">Data ridicării</div><div>{w.pickup_date ? new Date(w.pickup_date).toLocaleDateString('ro-RO') : '-'}</div></div>
                        <div className="col-span-2"><div className="text-xs text-muted-foreground">Motiv detaliat</div><div className="whitespace-pre-wrap">{w.reason}</div></div>
                        {w.pickup_address && (
                          <div className="col-span-2">
                            <div className="text-xs text-muted-foreground">Adresă ridicare</div>
                            <div className="text-sm">
                              {(w.pickup_address as { address?: string }).address}
                              {(w.pickup_address as { city?: string }).city && `, ${(w.pickup_address as { city: string }).city}`}
                              {(w.pickup_address as { phone?: string }).phone && ` • ${(w.pickup_address as { phone: string }).phone}`}
                            </div>
                          </div>
                        )}
                        {Array.isArray(w.images) && w.images.length > 0 && (
                          <div className="col-span-2">
                            <div className="text-xs text-muted-foreground mb-1">Poze atașate ({w.images.length})</div>
                            <ReturnPhotos images={w.images} size="md" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 p-3 rounded-lg bg-card">
                        <div className="space-y-1.5">
                          <Label className="text-xs">Status</Label>
                          <Select
                            value={edit.status}
                            onValueChange={(v) => setEditState((s) => ({ ...s, [w.id]: { ...edit, status: v as WarrantyStatus } }))}
                          >
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {(Object.keys(warrantyStatusLabel) as WarrantyStatus[]).map((s) => (
                                <SelectItem key={s} value={s}>{warrantyStatusLabel[s]}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Note service</Label>
                          <Textarea
                            value={edit.admin_notes}
                            onChange={(e) => setEditState((s) => ({ ...s, [w.id]: { ...edit, admin_notes: e.target.value } }))}
                            rows={3}
                            placeholder="Note interne / mesaj pentru client"
                          />
                        </div>
                        <Button onClick={() => save(w)} disabled={updateWarranty.isPending} className="w-full">
                          {updateWarranty.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                          Salvează modificările
                        </Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WarrantyManagement;
