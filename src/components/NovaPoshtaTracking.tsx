import { useState } from 'react';
import { Truck, MapPin, Calendar, Package, Loader2, RefreshCw, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface TrackingData {
  status: string;
  statusCode?: string;
  cityFrom?: string;
  cityTo?: string;
  warehouseFrom?: string;
  warehouseTo?: string;
  scheduledDelivery?: string;
  actualDelivery?: string;
  dateCreated?: string;
  trackingNumber: string;
}

interface Props {
  trackingNumber: string;
  recipientPhone?: string;
}

const NovaPoshtaTracking = ({ trackingNumber, recipientPhone }: Props) => {
  const [data, setData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res, error: fnErr } = await supabase.functions.invoke('track-nova-poshta', {
        body: { trackingNumber, phone: recipientPhone },
      });
      if (fnErr) throw fnErr;
      if (res?.error) throw new Error(res.error);
      setData(res);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Eroare la verificare';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const isDelivered = !!data?.actualDelivery;

  return (
    <div className="border border-primary/30 bg-primary/5 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-foreground flex items-center gap-2">
          <Truck className="w-4 h-4 text-primary" />
          Urmărire colet Nova Poshta
        </h4>
        <Button size="sm" variant="outline" onClick={fetchStatus} disabled={loading}>
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : data ? (
            <RefreshCw className="w-3.5 h-3.5" />
          ) : (
            'Verifică status'
          )}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        Cod: <span className="font-mono font-medium text-foreground">{trackingNumber}</span>
      </p>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {data && (
        <div className="space-y-3 text-sm">
          <div className={`flex items-start gap-2 p-3 rounded-lg ${isDelivered ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-background border border-border/50'}`}>
            {isDelivered ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            ) : (
              <Package className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            )}
            <div>
              <p className="font-medium text-foreground">{data.status}</p>
              {data.statusCode && (
                <p className="text-xs text-muted-foreground">Cod status: {data.statusCode}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.cityFrom && (
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">De la</p>
                  <p className="font-medium text-foreground">{data.cityFrom}</p>
                  {data.warehouseFrom && <p className="text-xs text-muted-foreground">{data.warehouseFrom}</p>}
                </div>
              </div>
            )}
            {data.cityTo && (
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Către</p>
                  <p className="font-medium text-foreground">{data.cityTo}</p>
                  {data.warehouseTo && <p className="text-xs text-muted-foreground">{data.warehouseTo}</p>}
                </div>
              </div>
            )}
            {data.scheduledDelivery && (
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Livrare estimată</p>
                  <p className="font-medium text-foreground">{data.scheduledDelivery}</p>
                </div>
              </div>
            )}
            {data.actualDelivery && (
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Livrat la</p>
                  <p className="font-medium text-foreground">{data.actualDelivery}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NovaPoshtaTracking;
