import { useState, useMemo } from 'react';
import { Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useCreateReturn, daysUntilReturnExpires } from '@/hooks/useReturns';
import { parseOrderItems, type PurchaseOrder, type PurchaseOrderItem } from '@/hooks/usePurchaseOrders';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface Props {
  order: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const REASONS = [
  'Produs defect',
  'Nu corespunde descrierii',
  'Am primit alt model/culoare',
  'Daune la transport',
  'Nu mai am nevoie',
  'Altul',
];

const ReturnRequestDialog = ({ order, open, onOpenChange }: Props) => {
  const items = useMemo(() => (order ? parseOrderItems(order.items) : []), [order]);
  const [selectedItemIdx, setSelectedItemIdx] = useState<string>('0');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const createReturn = useCreateReturn();

  // Get IMEI for selected item if available
  const { data: orderUnits } = useQuery({
    queryKey: ['order-units', order?.id],
    queryFn: async () => {
      if (!order) return [];
      const { data, error } = await supabase
        .from('order_units')
        .select('id, imei, product_unit_id, product_units(id, imei, product_id)')
        .eq('order_id', order.id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!order && open,
  });

  if (!order) return null;

  const selectedItem: PurchaseOrderItem | undefined = items[parseInt(selectedItemIdx, 10)];
  const idx = parseInt(selectedItemIdx, 10);

  // Try linked product_unit first; fallback to positional manual IMEI from order_units
  const linkedUnit = orderUnits?.find(
    (u) => u.product_units?.product_id === selectedItem?.product_id
  );
  const positionalUnit = orderUnits?.[idx];
  const matchedUnit = linkedUnit ?? positionalUnit;
  const displayImei =
    linkedUnit?.product_units?.imei ?? positionalUnit?.imei ?? null;
  const daysLeft = daysUntilReturnExpires(order.updated_at);

  const handleSubmit = async () => {
    if (!reason) {
      toast.error('Selectează un motiv');
      return;
    }
    if (!selectedItem) {
      toast.error('Selectează produsul');
      return;
    }

    try {
      await createReturn.mutateAsync({
        order_id: order.id,
        product_unit_id: matchedUnit?.product_unit_id ?? null,
        imei: matchedUnit?.product_units?.imei ?? null,
        product_name: selectedItem.brand
          ? `${selectedItem.brand} ${selectedItem.name}`
          : selectedItem.name,
        product_color: selectedItem.color ?? null,
        product_storage: selectedItem.storage ?? null,
        reason,
        description: description || null,
      });
      toast.success('Cererea de retur a fost trimisă');
      onOpenChange(false);
      setReason('');
      setDescription('');
      setSelectedItemIdx('0');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Eroare la trimitere';
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-primary" />
            Solicită Returnare
          </DialogTitle>
          <DialogDescription>
            Comanda #{order.id.slice(0, 8).toUpperCase()} • Mai ai {daysLeft} zile pentru a returna
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Selectare produs */}
          <div className="space-y-2">
            <Label>Produs returnat</Label>
            <Select value={selectedItemIdx} onValueChange={setSelectedItemIdx}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((item, idx) => (
                  <SelectItem key={idx} value={String(idx)}>
                    {item.brand ? `${item.brand} ${item.name}` : item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Detalii read-only */}
          {selectedItem && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
              <div>
                <Label className="text-xs text-muted-foreground">IMEI</Label>
                <Input
                  value={matchedUnit?.product_units?.imei || 'Neasociat'}
                  readOnly
                  className="font-mono text-sm bg-background"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Nume</Label>
                <Input
                  value={selectedItem.brand ? `${selectedItem.brand} ${selectedItem.name}` : selectedItem.name}
                  readOnly
                  className="bg-background"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Culoare</Label>
                <Input value={selectedItem.color || '-'} readOnly className="bg-background" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Memorie</Label>
                <Input value={selectedItem.storage || '-'} readOnly className="bg-background" />
              </div>
            </div>
          )}

          {/* Motiv */}
          <div className="space-y-2">
            <Label>Motiv returnare *</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Alege un motiv" />
              </SelectTrigger>
              <SelectContent>
                {REASONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Descriere */}
          <div className="space-y-2">
            <Label>Descriere (opțional)</Label>
            <Textarea
              placeholder="Descrie problema în detaliu..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1000}
            />
          </div>

          {!matchedUnit && (
            <div className="flex gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-sm">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-amber-700 dark:text-amber-300">
                IMEI-ul nu a fost asociat acestei comenzi. Adminul îl va completa manual.
              </p>
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={createReturn.isPending}
            className="w-full"
          >
            {createReturn.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Se trimite...</>
            ) : (
              <>Trimite cererea de retur</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReturnRequestDialog;