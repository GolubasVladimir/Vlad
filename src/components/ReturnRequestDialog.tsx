import { useState, useMemo, useRef } from 'react';
import { Loader2, RotateCcw, AlertCircle, Upload, X, ImagePlus } from 'lucide-react';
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
import { useAuth } from '@/contexts/AuthContext';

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

const MAX_PHOTOS = 5;
const MAX_FILE_MB = 5;

const ReturnRequestDialog = ({ order, open, onOpenChange }: Props) => {
  const { user } = useAuth();
  const items = useMemo(() => (order ? parseOrderItems(order.items) : []), [order]);
  const [selectedItemIdx, setSelectedItemIdx] = useState<string>('0');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createReturn = useCreateReturn();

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

  // Retururi existente pentru această comandă (orice status diferit de "rejected" blochează re-trimiterea)
  const { data: existingReturns } = useQuery({
    queryKey: ['order-existing-returns', order?.id],
    queryFn: async () => {
      if (!order) return [];
      const { data, error } = await supabase
        .from('returns')
        .select('id, status, product_name, product_color, product_storage, imei, product_unit_id')
        .eq('order_id', order.id)
        .neq('status', 'rejected');
      if (error) throw error;
      return data;
    },
    enabled: !!order && open,
  });

  if (!order) return null;

  const selectedItem: PurchaseOrderItem | undefined = items[parseInt(selectedItemIdx, 10)];
  const idx = parseInt(selectedItemIdx, 10);

  const linkedUnit = orderUnits?.find(
    (u) => u.product_units?.product_id === selectedItem?.product_id
  );
  const positionalUnit = orderUnits?.[idx];
  const matchedUnit = linkedUnit ?? positionalUnit;
  const displayImei =
    linkedUnit?.product_units?.imei ?? positionalUnit?.imei ?? null;
  const daysLeft = daysUntilReturnExpires(order.updated_at);

  // Verifică dacă un produs din comandă are deja un retur activ (nu "rejected")
  const itemHasActiveReturn = (
    item: PurchaseOrderItem | undefined,
    unitImei: string | null,
    unitId: string | null | undefined
  ): boolean => {
    if (!existingReturns || !item) return false;
    const fullName = item.brand ? `${item.brand} ${item.name}` : item.name;
    return existingReturns.some((r) => {
      if (unitId && r.product_unit_id && r.product_unit_id === unitId) return true;
      if (unitImei && r.imei && r.imei === unitImei) return true;
      return (
        r.product_name === fullName &&
        (r.product_color ?? null) === (item.color ?? null) &&
        (r.product_storage ?? null) === (item.storage ?? null)
      );
    });
  };

  const selectedHasActiveReturn = itemHasActiveReturn(
    selectedItem,
    displayImei,
    matchedUnit?.product_unit_id
  );

  const allItemsHaveActiveReturn =
    items.length > 0 &&
    items.every((it, i) => {
      const lUnit = orderUnits?.find((u) => u.product_units?.product_id === it.product_id);
      const pUnit = orderUnits?.[i];
      const mUnit = lUnit ?? pUnit;
      const imei = lUnit?.product_units?.imei ?? pUnit?.imei ?? null;
      return itemHasActiveReturn(it, imei, mUnit?.product_unit_id);
    });

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (files.length > remaining) {
      toast.error(`Poți adăuga maximum ${MAX_PHOTOS} poze`);
    }

    const accepted = files.slice(0, remaining).filter((f) => {
      if (!f.type.startsWith('image/')) {
        toast.error(`${f.name}: doar imagini sunt acceptate`);
        return false;
      }
      if (f.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error(`${f.name}: maxim ${MAX_FILE_MB}MB`);
        return false;
      }
      return true;
    });

    setPhotos((prev) => [
      ...prev,
      ...accepted.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (i: number) => {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[i].preview);
      return prev.filter((_, idx) => idx !== i);
    });
  };

  const uploadPhotos = async (): Promise<string[]> => {
    if (!user || photos.length === 0) return [];
    const urls: string[] = [];
    for (const { file } of photos) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/${order.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('return-photos')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('return-photos').getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  };

  const handleSubmit = async () => {
    if (!reason) {
      toast.error('Selectează un motiv');
      return;
    }
    if (!selectedItem) {
      toast.error('Selectează produsul');
      return;
    }
    if (selectedHasActiveReturn) {
      toast.error('Există deja o cerere de retur activă pentru acest produs');
      return;
    }

    try {
      setUploading(true);
      const imageUrls = await uploadPhotos();
      setUploading(false);

      const itemQty = Number(selectedItem.quantity ?? 1) || 1;
      const itemPrice = Number(selectedItem.price ?? 0) || 0;
      const suggestedRefund = +(itemPrice * itemQty).toFixed(2);

      await createReturn.mutateAsync({
        order_id: order.id,
        product_unit_id: matchedUnit?.product_unit_id ?? null,
        imei: displayImei,
        product_name: selectedItem.brand
          ? `${selectedItem.brand} ${selectedItem.name}`
          : selectedItem.name,
        product_color: selectedItem.color ?? null,
        product_storage: selectedItem.storage ?? null,
        reason,
        description: description || null,
        images: imageUrls,
        refund_amount: suggestedRefund > 0 ? suggestedRefund : null,
      });
      toast.success('Cererea de retur a fost trimisă');
      onOpenChange(false);
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      setPhotos([]);
      setReason('');
      setDescription('');
      setSelectedItemIdx('0');
    } catch (e: unknown) {
      setUploading(false);
      const msg = e instanceof Error ? e.message : 'Eroare la trimitere';
      toast.error(msg);
    }
  };

  const isSubmitting = uploading || createReturn.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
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
                {items.map((item, i) => {
                  const lUnit = orderUnits?.find((u) => u.product_units?.product_id === item.product_id);
                  const pUnit = orderUnits?.[i];
                  const mUnit = lUnit ?? pUnit;
                  const imei = lUnit?.product_units?.imei ?? pUnit?.imei ?? null;
                  const blocked = itemHasActiveReturn(item, imei, mUnit?.product_unit_id);
                  return (
                    <SelectItem key={i} value={String(i)} disabled={blocked}>
                      {item.brand ? `${item.brand} ${item.name}` : item.name}
                      {blocked ? ' • retur activ' : ''}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Detalii read-only */}
          {selectedItem && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
              <div>
                <Label className="text-xs text-muted-foreground">IMEI</Label>
                <Input
                  value={displayImei || 'Neasociat'}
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

          {/* Poze */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Poze (opțional, max {MAX_PHOTOS})</Label>
              <span className="text-xs text-muted-foreground">{photos.length}/{MAX_PHOTOS}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Adaugă fotografii cu defectul/produsul pentru o evaluare mai rapidă (max {MAX_FILE_MB}MB/poză)
            </p>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {photos.map((p, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border bg-muted">
                  <img src={p.preview} alt={`Poza ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                    aria-label="Șterge poză"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTOS && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span className="text-xs">Adaugă</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />
          </div>

          {!displayImei && (
            <div className="flex gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-sm">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-amber-700 dark:text-amber-300">
                IMEI-ul nu a fost asociat acestei comenzi. Adminul îl va completa manual.
              </p>
            </div>
          )}

          {selectedHasActiveReturn && (
            <div className="flex gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm">
              <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-destructive">
                Ai deja o cerere de retur activă pentru acest produs. Așteaptă procesarea ei sau alege alt produs.
              </p>
            </div>
          )}

          {allItemsHaveActiveReturn && (
            <div className="flex gap-2 p-3 rounded-lg bg-muted border border-border text-sm">
              <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-muted-foreground">
                Toate produsele din această comandă au deja cereri de retur active.
              </p>
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || selectedHasActiveReturn || allItemsHaveActiveReturn}
            className="w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {uploading ? 'Se încarcă pozele...' : 'Se trimite...'}
              </>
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
