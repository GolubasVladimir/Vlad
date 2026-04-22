import { motion } from 'framer-motion';
import { Award, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useLoyalty, loyaltyLevelLabel, loyaltyLevelColor } from '@/hooks/useLoyalty';

interface Props {
  variant?: 'full' | 'compact';
}

const LoyaltyCard = ({ variant = 'full' }: Props) => {
  const { data: stats, isLoading } = useLoyalty();

  if (isLoading || !stats) {
    return (
      <div className="rounded-2xl border border-border/50 bg-card p-4 animate-pulse h-32" />
    );
  }

  const isMaxLevel = stats.current_level >= 3;
  const progressPct = isMaxLevel
    ? 100
    : Math.min(100, ((stats.total_transactions % 50) / 50) * 100 || (stats.total_transactions / stats.next_threshold) * 100);

  const levelLabel = loyaltyLevelLabel(stats.current_level);
  const gradient = loyaltyLevelColor(stats.current_level);

  if (variant === 'compact') {
    return (
      <div className="rounded-xl border border-border/50 bg-card p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Nivel {levelLabel}</span>
          </div>
          <span className="text-sm font-bold text-primary">-{stats.discount_percent}%</span>
        </div>
        {!isMaxLevel && (
          <>
            <Progress value={progressPct} className="h-1.5" />
            <p className="text-xs text-muted-foreground">
              Încă {stats.transactions_until_next} tranzacții până la {stats.next_threshold === 100 ? '10%' : stats.next_threshold === 150 ? '15%' : '5%'} discount
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-card"
    >
      <div className={`bg-gradient-to-r ${gradient} p-5 text-white`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Award className="w-5 h-5" />
              <span className="text-sm font-medium opacity-90">Nivel Loialitate</span>
            </div>
            <h3 className="text-2xl font-bold">{levelLabel}</h3>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{stats.discount_percent}%</div>
            <div className="text-xs opacity-90">discount activ</div>
          </div>
        </div>
      </div>
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-2xl font-bold text-foreground">{stats.total_transactions}</div>
            <div className="text-xs text-muted-foreground">Total tranzacții</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-foreground">{stats.total_purchases}</div>
            <div className="text-xs text-muted-foreground">Cumpărări</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-foreground">{stats.total_sales}</div>
            <div className="text-xs text-muted-foreground">Vânzări</div>
          </div>
        </div>

        {!isMaxLevel ? (
          <div className="space-y-2 pt-2 border-t border-border/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Următorul prag
              </span>
              <span className="font-medium">
                {stats.transactions_until_next} tranz. → {stats.next_threshold === 100 ? '10%' : stats.next_threshold === 150 ? '15%' : '5%'}
              </span>
            </div>
            <Progress value={progressPct} className="h-2" />
          </div>
        ) : (
          <div className="pt-2 border-t border-border/50 text-center">
            <p className="text-sm font-medium text-primary">🎉 Ai atins nivelul maxim!</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default LoyaltyCard;