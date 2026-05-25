import { useState, useMemo, useRef } from 'react';
import { Loader2, Wrench, AlertCircle, X, ImagePlus, Info } from 'lucide-react';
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
import { useCreateWarranty } from '@/hooks/useWarranties';
import { parseOrderItems, type PurchaseOrder, type PurchaseOrderItem } from '@/hooks/usePurchaseOrders';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';

interface Props {
  order: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MAX_PHOTOS = 5;
const MAX_FILE_MB = 5;

const WarrantyRequestDialog = ({ order, open, onOpenChange }: Props) => {
  const { user } = useAuth();
  const items = useMemo(() => (order ? parseOrderItems(order.items) : []), [order]);
  const [selectedItemIdx, setSelectedItemIdx] = useState<string>('0');
  const [reason, setReason] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createWarranty = useCreateWarranty();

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

  const linkedUnit = orderUnits?.find(
    (u) => u.product_units?.product_id === selectedItem?.product_id
  );
  const positionalUnit = orderUnits?.[idx];
  const matchedUnit = linkedUnit ?? positionalUnit;
  const displayImei = linkedUnit?.product_units?.imei ?? positionalUnit?.imei ?? null;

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
    const paths: string[] = [];
    for (const { file } of photos) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `warranty/${user.id}/${order.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('return-photos')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;
      paths.push(path);
    }
    return paths;
  };

  const handleSubmit = async () => {
    if (!reason.trim() || reason.trim().length < 20) {
      toast.error('Te rugăm să detaliezi motivul (minim 20 caractere)');
      return;
    }
    if (!selectedItem) {
      toast.error('Selectează produsul');
      return;
    }
    if (!pickupDate) {
      toast.error('Alege o dată de ridicare');
      return;
    }

    try {
      setUploading(true);
      const imageUrls = await uploadPhotos();
      setUploading(false);

      await createWarranty.mutateAsync({
        order_id: order.id,
        product_unit_id: matchedUnit?.product_unit_id ?? null,
        imei: displayImei,
        product_name: selectedItem.brand
          ? `${selectedItem.brand} ${selectedItem.name}`
          : selectedItem.name,
        product_color: selectedItem.color ?? null,
        product_storage: selectedItem.storage ?? null,
        reason: reason.trim(),
        pickup_date: pickupDate,
        pickup_address: (order.shipping_address as Record<string, unknown>) ?? null,
        images: imageUrls,
      });
      toast.success('Cererea de garanție a fost trimisă');
      onOpenChange(false);
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      setPhotos([]);
      setReason('');
      setPickupDate('');
      setSelectedItemIdx('0');
    } catch (e: unknown) {
      setUploading(false);
      const msg = e instanceof Error ? e.message : 'Eroare la trimitere';
      toast.error(msg);
    }
  };

  const isSubmitting = uploading || createWarranty.isPending;
  const today = new Date().toISOString().split('T')[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            Trimite în Garanție
          </DialogTitle>
          <DialogDescription>
            Comanda #{order.id.slice(0, 8).toUpperCase()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Produs</Label>
            <Select value={selectedItemIdx} onValueChange={setSelectedItemIdx}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {items.map((item, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {item.brand ? `${item.brand} ${item.name}` : item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedItem && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
              <div>
                <Label className="text-xs text-muted-foreground">IMEI</Label>
                <Input value={displayImei || 'Neasociat'} readOnly className="font-mono text-sm bg-background" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Nume</Label>
                <Input value={selectedItem.brand ? `${selectedItem.brand} ${selectedItem.name}` : selectedItem.name} readOnly className="bg-background" />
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

          <div className="space-y-2">
            <Label>Motiv trimitere în garanție *</Label>
            <Textarea
              placeholder="Descrie în detaliu problema (ex: nu pornește după încărcare completă, ecran cu pixeli morți, etc.)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={5}
              maxLength={2000}
            />
            <p className="text-xs text-muted-foreground">{reason.length}/2000 caractere — detaliază cât mai mult</p>
          </div>

          <div className="space-y-2">
            <Label>Data ridicării de la adresa ta *</Label>
            <Input type="date" value={pickupDate} min={today} onChange={(e) => setPickupDate(e.target.value)} />
            {order.shipping_address && (
              <p className="text-xs text-muted-foreground">
                Curierul va ridica de la: {(order.shipping_address as { address?: string; city?: string }).address ?? '-'}
                {(order.shipping_address as { city?: string }).city && `, ${(order.shipping_address as { city: string }).city}`}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Poze (opțional, max {MAX_PHOTOS})</Label>
              <span className="text-xs text-muted-foreground">{photos.length}/{MAX_PHOTOS}</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {photos.map((p, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border bg-muted">
                  <img src={p.preview} alt={`Poza ${i + 1}`} className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-md">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS && (
                <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary">
                  <ImagePlus className="w-5 h-5" />
                  <span className="text-xs">Adaugă</span>
                </button>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFilesSelected} className="hidden" />
          </div>

          {/* Info importantă */}
          <div className="flex gap-2 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-sm">
            <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-amber-900 dark:text-amber-200">
              <p className="font-bold">IMPORTANT!</p>
              <p>
                Te rugăm să te asiguri că ai orice conturi eliminate de pe dispozitiv (iCloud, Android - Samsung, Huawei sau Xiaomi - sau alte conturi personale), acesta fiind resetat complet din fabrică și că nu ai coduri de acces existente. De asemenea, te rugăm să nu trimiți produsul cu accesorii (huse, încărcătoare, căști etc.)
              </p>
              <p>
                Este important să detaliezi motivul trimiterii în garanție cât mai mult posibil pentru a îl putea replica în service și pentru ca reparația să fie de succes.
              </p>
              <p>Te asigurăm că facem tot posibilul să soluționăm situația în cel mai scurt timp!</p>
              <p>
                O reparație în service-ul nostru durează în medie 2-10 zile lucrătoare și vom actualiza informația mereu pentru tine, prin SMS/mail și contul tău de client.
              </p>
            </div>
          </div>

          <Button onClick={handleSubmit} disabled={isSubmitting} variant="hero" className="w-full">
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{uploading ? 'Se încarcă pozele...' : 'Se trimite...'}</>
            ) : (
              <>Trimite în Garanție</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WarrantyRequestDialog;
