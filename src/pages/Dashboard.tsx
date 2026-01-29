import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, DollarSign, Truck, Search, LogOut, Plus, Settings, ShieldCheck, ShoppingBag } from 'lucide-react';
import { formatPrice } from '@/lib/currency';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useAdmin } from '@/hooks/useAdmin';
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PurchaseOrderHistory from '@/components/PurchaseOrderHistory';
import type { Enums } from '@/integrations/supabase/types';

type OrderStatus = Enums<'order_status'>;

const statusConfig: Record<OrderStatus, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', label: 'Pending' },
  shipped: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Shipped' },
  received: { icon: Package, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Received' },
  verified: { icon: Search, color: 'text-cyan-600', bg: 'bg-cyan-100', label: 'Verified' },
  paid: { icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10', label: 'Paid' },
  cancelled: { icon: Clock, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Cancelled' },
};

const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const { orders, isLoading } = useOrders();
  const { data: purchaseOrders } = usePurchaseOrders();
  const { isAdmin } = useAdmin();
  const navigate = useNavigate();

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

  const totalEarnings = orders
    .filter((o) => o.status === 'paid')
    .reduce((sum, o) => sum + o.quoted_price, 0);

  const pendingOrders = orders.filter((o) => !['paid', 'cancelled'].includes(o.status));

  const totalSpent = (purchaseOrders || [])
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">My Dashboard</h1>
              <p className="text-muted-foreground">Track your orders and activity</p>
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
                Settings
              </Button>
              <Button variant="hero" onClick={() => navigate('/')}>
                <Plus className="w-4 h-4 mr-2" />
                Sell Device
              </Button>
              <Button variant="ghost" onClick={signOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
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
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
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
                  <p className="text-sm text-muted-foreground">Sell Orders</p>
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
                  <p className="text-sm text-muted-foreground">In Progress</p>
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
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold text-foreground">{formatPrice(totalSpent)}</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Orders Tabs */}
          <Tabs defaultValue="sell" className="space-y-6">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="sell" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Sell Orders
              </TabsTrigger>
              <TabsTrigger value="purchase" className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                Purchase History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sell">
              {/* Sell Orders List */}
              <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
                <div className="px-6 py-4 border-b border-border/50">
                  <h2 className="text-lg font-semibold text-foreground">Recent Sell Orders</h2>
                </div>

                {isLoading ? (
                  <div className="p-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No sell orders yet</h3>
                    <p className="text-muted-foreground mb-6">Start selling your devices to see them here</p>
                    <Button variant="hero" onClick={() => navigate('/')}>
                      Sell Your First Device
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
                                <h3 className="font-medium text-foreground">
                                  {order.brand} {order.model}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {order.storage && `${order.storage} • `}
                                  {order.condition} condition
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-right">
                                <p className="text-lg font-bold text-foreground">
                                  {formatPrice(order.quoted_price)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(order.created_at).toLocaleDateString()}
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
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
