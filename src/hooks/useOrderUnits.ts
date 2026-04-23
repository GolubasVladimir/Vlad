import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

export type OrderUnit = Tables<'order_units'>;

export const useOrderUnits = (orderId: string | undefined) => {
  return useQuery({
    queryKey: ['order-units', orderId],
    queryFn: async () => {
      if (!orderId) return [];
      const { data, error } = await supabase
        .from('order_units')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as OrderUnit[];
    },
    enabled: !!orderId,
  });
};

export const useSetOrderImei = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      orderId,
      imeis,
      variantSnapshot,
    }: {
      orderId: string;
      imeis: string[];
      variantSnapshot?: Record<string, unknown>;
    }) => {
      // Strategy: delete existing order_units that have NO product_unit_id (manual entries),
      // then re-insert. Auto-linked units (with product_unit_id) are kept.
      const { error: delErr } = await supabase
        .from('order_units')
        .delete()
        .eq('order_id', orderId)
        .is('product_unit_id', null);
      if (delErr) throw delErr;

      const cleanImeis = imeis.map((s) => s.trim()).filter(Boolean);
      if (cleanImeis.length > 0) {
        const { error: insErr } = await supabase.from('order_units').insert(
          cleanImeis.map((imei) => ({
            order_id: orderId,
            imei,
            assigned_at: new Date().toISOString(),
            variant_snapshot: variantSnapshot || null,
          }))
        );
        if (insErr) throw insErr;
      }
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['order-units', vars.orderId] });
      toast.success('IMEI salvat');
    },
    onError: (e: Error) => toast.error(e.message),
  });
};