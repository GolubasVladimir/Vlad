import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, DollarSign, Truck, Search, LogOut, Plus, Settings, ShieldCheck, ShoppingBag, RotateCcw, Wrench } from 'lucide-react';
import { formatPrice } from '@/lib/currency';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useAdmin } from '@/hooks/useAdmin';
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders';
import { useProfile } from '@/hooks/useProfile';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PurchaseOrderHistory from '@/components/PurchaseOrderHistory';
import SellOrderDetailsDialog from '@/components/SellOrderDetailsDialog';
import LoyaltyCard from '@/components/LoyaltyCard';
import MyReturns from '@/components/MyReturns';
import MyWarranties from '@/components/MyWarranties';
import type { Tables, Enums } from '@/integrations/supabase/types';

type SellOrder = Tables<'sell_orders'>;

type OrderStatus = Enums<'order_status'>;

const statusConfig: Record<OrderStatus, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', label: 'În Așteptare' },
  shipped: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Expediat' },
  received: { icon: Package, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Primit' },
  verified: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Acceptat' },
  paid: { icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10', label: 'Plătit' },
  cancelled: { icon: Clock, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Respins' },
};

const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const { orders, isLoading } = useOrders();
  const { data: purchaseOrders } = usePurchaseOrders();
  const { isAdmin } = useAdmin();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const [selectedSellOrder, setSelectedSellOrder] = useState<SellOrder | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Total câștiguri: suma tuturor vânzărilor finalizate (acceptate sau plătite)
  const totalEarnings = orders
    .filter((o) => ['accepted', 'paid', 'completed'].includes(o.status))
    .reduce((sum, o) => sum + Number(o.quoted_price || 0), 0);

  const pendingOrders = orders.filter((o) => !['paid', 'completed', 'cancelled', 'rejected'].includes(o.status));

  // Total cheltuit: suma tuturor cumpărăturilor (excluzând cele anulate)
  const totalSpent = (purchaseOrders || [])
    .filter((o) => !['cancelled', 'refunded'].includes(o.status))
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Bună, {profile?.full_name || user?.email?.split('@')[0] || 'Utilizator'}!
              </h1>
              <div className="text-muted-foreground space-y-0.5">
                <p>Urmărește comenzile și activitatea ta</p>
                <div className="flex flex-wrap gap-x-4 text-sm mt-1">
                  {profile?.email && <span>📧 {profile.email}</span>}
                  {profile?.phone && <span>📱 +373 {profile.phone}</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {isAdmin && (
                <Button variant="outline" onClick={() => navigate('/admin')}>
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              )}
              <Button variant="outline" onClick={() => navigate('/settings')}>
                <Settings className="w-4 h-4 mr-2" />
                Setări
              </Button>
              <Button variant="hero" onClick={() => navigate('/')}>
                <Plus className="w-4 h-4 mr-2" />
                Vinde Dispozitiv
              </Button>
              <Button variant="ghost" onClick={signOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Deconectare
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border/50 p-6 shadow-card"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Câștiguri</p>
                  <p className="text-2xl font-bold text-foreground">{formatPrice(totalEarnings)}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl border border-border/50 p-6 shadow-card"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                  <Package className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Comenzi Vânzare</p>
                  <p className="text-2xl font-bold text-foreground">{orders.length}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl border border-border/50 p-6 shadow-card"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                  <Clock className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">În Procesare</p>
                  <p className="text-2xl font-bold text-foreground">{pendingOrders.length}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card rounded-2xl border border-border/50 p-6 shadow-card"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Cheltuit</p>
                  <p className="text-2xl font-bold text-foreground">{formatPrice(totalSpent)}</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Loyalty card */}
          <div className="mb-10">
            <LoyaltyCard />
          </div>

          {/* Orders Tabs */}
          <Tabs defaultValue="sell" className="space-y-6">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="sell" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Comenzi Vânzare
              </TabsTrigger>
              <TabsTrigger value="purchase" className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                Istoric Achiziții
              </TabsTrigger>
              <TabsTrigger value="returns" className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Retururi
              </TabsTrigger>
              <TabsTrigger value="warranties" className="flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                Garanțiile Mele
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sell">
              {/* Sell Orders List */}
              <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
                <div className="px-6 py-4 border-b border-border/50">
                  <h2 className="text-lg font-semibold text-foreground">Comenzi Recente de Vânzare</h2>
                </div>

                {isLoading ? (
                  <div className="p-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">Nu ai comenzi de vânzare</h3>
                    <p className="text-muted-foreground mb-6">Începe să vinzi dispozitivele pentru a le vedea aici</p>
                    <Button variant="hero" onClick={() => navigate('/')}>
                      Vinde Primul Dispozitiv
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {orders.map((order, index) => {
                      const status = statusConfig[order.status];
                      const StatusIcon = status.icon;
                      return (
                        <motion.div
                          key={order.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-6 hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-full ${status.bg} flex items-center justify-center`}>
                                <StatusIcon className={`w-6 h-6 ${status.color}`} />
                              </div>
                              <div>
                                <button
                                  onClick={() => setSelectedSellOrder(order)}
                                  className="font-medium text-foreground hover:text-primary hover:underline transition-colors text-left block"
                                >
                                  Comandă #{order.id.slice(0, 8).toUpperCase()}
                                </button>
                                <p className="text-sm text-foreground">
                                  {order.brand} {order.model}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {order.storage && `${order.storage} • `}
                                  stare {order.condition}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-right">
                                <p className="text-lg font-bold text-foreground">
                                  {formatPrice(order.quoted_price)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(order.created_at).toLocaleDateString('ro-RO')}
                                </p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.bg} ${status.color}`}>
                                {status.label}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="purchase">
              <PurchaseOrderHistory />
            </TabsContent>

            <TabsContent value="returns">
              <MyReturns />
            </TabsContent>

            <TabsContent value="warranties">
              <MyWarranties />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
      <SellOrderDetailsDialog
        order={selectedSellOrder}
        open={!!selectedSellOrder}
        onOpenChange={(open) => !open && setSelectedSellOrder(null)}
        statusLabel={selectedSellOrder ? statusConfig[selectedSellOrder.status].label : undefined}
      />
    </div>
  );
};

export default Dashboard;
