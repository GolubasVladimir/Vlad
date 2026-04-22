import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Smartphone, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  useProductUnits,
  useAddProductUnits,
  useUpdateProductUnit,
  useDeleteProductUnit,
  type UnitStatus,
} from '@/hooks/useProductUnits';
import type { Product } from '@/hooks/useProducts';

const statusLabels: Record<UnitStatus, { label: string; className: string }> = {
  available: { label: 'Disponibil', className: 'bg-emerald-100 text-emerald-700' },
  reserved: { label: 'Rezervat', className: 'bg-amber-100 text-amber-700' },
  sold: { label: 'Vândut', className: 'bg-blue-100 text-blue-700' },
  returned: { label: 'Returnat', className: 'bg-purple-100 text-purple-700' },
  damaged: { label: 'Defect', className: 'bg-destructive/10 text-destructive' },
};

interface Props {
  product: Product;
}

const ProductUnitsManager = ({ product }: Props) => {
  const { data: units, isLoading } = useProductUnits(product.id);
  const addUnits = useAddProductUnits();
  const updateUnit = useUpdateProductUnit();
  const deleteUnit = useDeleteProductUnit();

  const [newImeis, setNewImeis] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const handleAdd = async () => {
    const imeis = newImeis
      .split(/[\s,;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 14 && s.length <= 17 && /^\d+$/.test(s));

    if (imeis.length === 0) {
      toast.error('Introdu cel puțin un IMEI valid (14-17 cifre)');
      return;
    }

    try {
      await addUnits.mutateAsync({ productId: product.id, imeis, notes: newNotes });
      toast.success(`${imeis.length} unitate(i) adăugate cu succes`);
      setNewImeis('');
      setNewNotes('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Eroare la adăugare';
      if (msg.includes('duplicate') || msg.includes('unique')) {
        toast.error('Unul sau mai multe IMEI-uri există deja în sistem');
      } else {
        toast.error(msg);
      }
    }
  };

  const handleStatusChange = async (id: string, status: UnitStatus) => {
    try {
      await updateUnit.mutateAsync({ id, status });
      toast.success('Status actualizat');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Eroare');
    }
  };

  const handleDelete = async (id: string, imei: string) => {
    if (!window.confirm(`Sigur ștergi unitatea cu IMEI ${imei}?`)) return;
    try {
      await deleteUnit.mutateAsync(id);
      toast.success('Unitate ștearsă');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Eroare');
    }
  };

  const stats = units?.reduce(
    (acc, u) => {
      acc.total++;
      acc[u.status]++;
      return acc;
    },
    { total: 0, available: 0, reserved: 0, sold: 0, returned: 0, damaged: 0 } as Record<string, number>
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="text-xs text-muted-foreground">Total unități</div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
            <div className="text-xs text-emerald-700 dark:text-emerald-400">Disponibile</div>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{stats.available}</div>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
            <div className="text-xs text-blue-700 dark:text-blue-400">Vândute</div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">{stats.sold}</div>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20">
            <div className="text-xs text-amber-700 dark:text-amber-400">Rezervate</div>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-400">{stats.reserved}</div>
          </div>
        </div>
      )}

      {/* Add new */}
      <div className="p-4 rounded-xl border border-border/50 bg-card space-y-3">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-primary" />
          <h4 className="font-semibold">Adaugă unități noi (IMEI)</h4>
        </div>
        <Textarea
          placeholder="Introdu unul sau mai multe IMEI-uri (separate prin virgulă, spațiu sau pe linii noi)&#10;Ex: 356938035643809, 356938035643810"
          value={newImeis}
          onChange={(e) => setNewImeis(e.target.value)}
          rows={3}
          className="font-mono text-sm"
        />
        <Input
          placeholder="Notițe (opțional) - ex: Lot import martie 2026"
          value={newNotes}
          onChange={(e) => setNewNotes(e.target.value)}
        />
        <Button onClick={handleAdd} disabled={addUnits.isPending} className="w-full">
          {addUnits.isPending ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Se adaugă...</>
          ) : (
            <><Plus className="w-4 h-4 mr-2" /> Adaugă unități</>
          )}
        </Button>
      </div>

      {/* Units list */}
      <div>
        <h4 className="font-semibold mb-3 flex items-center gap-2">
          <Smartphone className="w-4 h-4" /> Unități în stoc
        </h4>
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : units && units.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {units.map((unit) => (
              <motion.div
                key={unit.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-card"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-sm font-medium truncate">{unit.imei}</div>
                  {unit.notes && <div className="text-xs text-muted-foreground truncate">{unit.notes}</div>}
                  <div className="text-xs text-muted-foreground">
                    Adăugat: {new Date(unit.created_at).toLocaleDateString('ro-RO')}
                    {unit.sold_at && ` • Vândut: ${new Date(unit.sold_at).toLocaleDateString('ro-RO')}`}
                  </div>
                </div>
                <Badge className={statusLabels[unit.status].className}>
                  {statusLabels[unit.status].label}
                </Badge>
                <Select
                  value={unit.status}
                  onValueChange={(v) => handleStatusChange(unit.id, v as UnitStatus)}
                  disabled={unit.status === 'sold'}
                >
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(statusLabels) as UnitStatus[])
                      .filter((s) => s !== 'sold')
                      .map((s) => (
                        <SelectItem key={s} value={s}>{statusLabels[s].label}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => handleDelete(unit.id, unit.imei)}
                  disabled={unit.status === 'sold'}
                  title={unit.status === 'sold' ? 'Nu poți șterge unități vândute' : 'Șterge'}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-muted-foreground border border-dashed rounded-lg">
            <Smartphone className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">Nicio unitate în stoc pentru acest produs</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductUnitsManager;