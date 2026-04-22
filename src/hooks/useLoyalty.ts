import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface LoyaltyStats {
  total_transactions: number;
  total_purchases: number;
  total_sales: number;
  current_level: number;
  discount_percent: number;
  next_threshold: number;
  transactions_until_next: number;
}

export const useLoyalty = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['loyalty', user?.id],
    queryFn: async (): Promise<LoyaltyStats | null> => {
      if (!user) return null;
      const { data, error } = await supabase.rpc('get_loyalty_stats', { _user_id: user.id });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return row ?? null;
    },
    enabled: !!user,
  });
};

export const loyaltyLevelLabel = (level: number): string => {
  switch (level) {
    case 3: return 'Diamond';
    case 2: return 'Gold';
    case 1: return 'Silver';
    default: return 'Bronze';
  }
};

export const loyaltyLevelColor = (level: number): string => {
  switch (level) {
    case 3: return 'from-cyan-400 to-blue-600';
    case 2: return 'from-amber-400 to-yellow-600';
    case 1: return 'from-slate-300 to-slate-500';
    default: return 'from-orange-400 to-amber-700';
  }
};