import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from './useAdmin';
import type { Database } from '@/integrations/supabase/types';

export type ReturnRow = Database['public']['Tables']['returns']['Row'];
export type ReturnStatus = Database['public']['Enums']['return_status'];

export interface CreateReturnInput {
  order_id: string;
  product_unit_id?: string | null;
  imei?: string | null;
  product_name?: string | null;
  product_color?: string | null;
  product_storage?: string | null;
  reason: string;
  description?: string | null;
  images?: string[] | null;
  refund_amount?: number | null;
}

export const useUserReturns = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['user-returns', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('returns')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ReturnRow[];
    },
    enabled: !!user,
  });
};

export const useAdminReturns = () => {
  const { isAdmin } = useAdmin();
  return useQuery({
    queryKey: ['admin-returns'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('returns')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ReturnRow[];
    },
    enabled: isAdmin,
  });
};

export const useCreateReturn = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: CreateReturnInput) => {
      if (!user) throw new Error('Trebuie să fii autentificat');
      const { data, error } = await supabase
        .from('returns')
        .insert({ ...input, user_id: user.id, status: 'in_review' })
        .select()
        .single();
      if (error) throw error;

      // Trimite notificare admin (best-effort, nu blocheaza)
      try {
        await supabase.functions.invoke('send-return-notification', {
          body: {
            returnId: data.id,
            orderId: data.order_id,
            customerEmail: user.email,
            customerName: user.user_metadata?.full_name,
            productName: data.product_name,
            imei: data.imei,
            productColor: data.product_color,
            productStorage: data.product_storage,
            reason: data.reason,
            description: data.description,
          },
        });
      } catch (e) {
        console.warn('Failed to send return notification email:', e);
      }

      // Trimite email "in analiza" catre client (best-effort)
      try {
        await supabase.functions.invoke('send-return-status-email', {
          body: {
            returnId: data.id,
            orderId: data.order_id,
            customerEmail: user.email,
            customerName: user.user_metadata?.full_name,
            productName: data.product_name,
            status: 'in_review',
          },
        });
      } catch (e) {
        console.warn('Failed to send return in_review email:', e);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-returns'] });
      queryClient.invalidateQueries({ queryKey: ['admin-returns'] });
    },
  });
};

export const useUpdateReturn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string; status?: ReturnStatus; admin_notes?: string; refund_amount?: number; received_at?: string; refunded_at?: string }) => {
      // Obtine starea curenta inainte de update pentru a detecta schimbarea
      const { data: prev } = await supabase.from('returns').select('status').eq('id', id).maybeSingle();

      const { data, error } = await supabase.from('returns').update(updates).eq('id', id).select().single();
      if (error) throw error;

      // Daca s-a schimbat statusul, trimite email clientului (best-effort)
      if (updates.status && prev?.status !== updates.status &&
          ['in_review', 'received', 'refunded', 'rejected'].includes(updates.status)) {
        try {
          // Obtine email-ul clientului din comanda
          const { data: order } = await supabase
            .from('purchase_orders')
            .select('customer_email, customer_name')
            .eq('id', data.order_id)
            .maybeSingle();

          if (order?.customer_email) {
            await supabase.functions.invoke('send-return-status-email', {
              body: {
                returnId: data.id,
                orderId: data.order_id,
                customerEmail: order.customer_email,
                customerName: order.customer_name,
                productName: data.product_name,
                status: updates.status,
                refundAmount: data.refund_amount,
                adminNotes: data.admin_notes,
              },
            });
          }
        } catch (e) {
          console.warn('Failed to send return status email:', e);
        }
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-returns'] });
      queryClient.invalidateQueries({ queryKey: ['user-returns'] });
    },
  });
};

/** Verifică dacă o comandă este eligibilă pentru retur (status valid + < 30 zile) */
export const isOrderReturnable = (status: string, updatedAt: string): boolean => {
  if (status !== 'delivered') return false;
  const updated = new Date(updatedAt).getTime();
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return updated > thirtyDaysAgo;
};

export const daysUntilReturnExpires = (updatedAt: string): number => {
  const updated = new Date(updatedAt).getTime();
  const expires = updated + 30 * 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((expires - Date.now()) / (24 * 60 * 60 * 1000)));
};