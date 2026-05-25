import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from './useAdmin';
import type { Database } from '@/integrations/supabase/types';

export type WarrantyRow = Database['public']['Tables']['warranty_requests']['Row'];
export type WarrantyStatus = Database['public']['Enums']['warranty_status'];

export interface CreateWarrantyInput {
  order_id: string;
  product_unit_id?: string | null;
  imei?: string | null;
  product_name?: string | null;
  product_color?: string | null;
  product_storage?: string | null;
  reason: string;
  pickup_date?: string | null;
  pickup_address?: Record<string, unknown> | null;
  images?: string[] | null;
}

export const useUserWarranties = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['user-warranties', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('warranty_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as WarrantyRow[];
    },
    enabled: !!user,
  });
};

export const useAdminWarranties = () => {
  const { isAdmin } = useAdmin();
  return useQuery({
    queryKey: ['admin-warranties'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('warranty_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as WarrantyRow[];
    },
    enabled: isAdmin,
  });
};

export const useCreateWarranty = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: CreateWarrantyInput) => {
      if (!user) throw new Error('Trebuie să fii autentificat');
      const { data, error } = await supabase
        .from('warranty_requests')
        .insert({ ...input, user_id: user.id, status: 'new' } as never)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-warranties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-warranties'] });
    },
  });
};

export const useUpdateWarranty = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string;
      status?: WarrantyStatus;
      admin_notes?: string;
      received_at?: string;
      completed_at?: string;
    }) => {
      const { data, error } = await supabase
        .from('warranty_requests')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-warranties'] });
      queryClient.invalidateQueries({ queryKey: ['user-warranties'] });
    },
  });
};

export const warrantyStatusLabel: Record<WarrantyStatus, string> = {
  new: 'Nouă',
  in_review: 'În analiză',
  awaiting_pickup: 'Așteptare ridicare',
  received: 'Recepționat',
  in_repair: 'În reparație',
  repaired: 'Reparat',
  shipped_back: 'Expediat înapoi',
  completed: 'Finalizat',
  rejected: 'Respins',
};
