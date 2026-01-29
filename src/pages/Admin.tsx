import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package, Clock, CheckCircle, DollarSign, Truck, Search,
  ArrowLeft, Loader2, Users, ShieldCheck, XCircle, Eye,
  ChevronDown, Mail, Phone, CreditCard, Building, ShoppingBag, ShoppingCart,
  Image, Check, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PurchaseOrderManagement from '@/components/admin/PurchaseOrderManagement';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from '@/hooks/useAdmin';
import { useAdminOrders } from '@/hooks/useAdminOrders';
import { toast } from 'sonner';
import type { Enums } from '@/integrations/supabase/types';

type OrderStatus = Enums<'order_status'>;

const statusConfig: Record<OrderStatus, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', label: 'Pending' },
  shipped: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Shipped' },
  received: { icon: Package, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Received' },
  verified: { icon: Search, color: 'text-cyan-600', bg: 'bg-cyan-100', label: 'Verified' },
  paid: { icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10', label: 'Paid' },
  cancelled: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Cancelled' },
};

const statusOrder: OrderStatus[] = ['pending', 'shipped', 'received', 'verified', 'paid'];

const Admin = () => {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { orders, stats, isLoading, updateStatus, isUpdating } = useAdminOrders();
  const navigate = useNavigate();

  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!adminLoading && !isAdmin && user) {
      toast.error('Access denied. Admin privileges required.');
      navigate('/dashboard');
    }
  }, [isAdmin, adminLoading, user, navigate]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateStatus({ id: orderId, status: newStatus, notes: notes || undefined });
      toast.success(`Order status updated to ${statusConfig[newStatus].label}`);
      setSelectedOrder(null);
      setNotes('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter(o => o.status === statusFilter);

  if (authLoading || adminLoading || (isLoading && isAdmin)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-primary" />
                <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/admin/products')}>
              <ShoppingBag className="w-4 h-4 mr-2" />
              Manage Products
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="seller-offers" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="seller-offers" className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Seller Offers
            </TabsTrigger>
            <TabsTrigger value="purchase-orders" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Purchase Orders
            </TabsTrigger>
          </TabsList>

          <TabsContent value="seller-offers" className="space-y-6">
            {/* Stats */}
            {stats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-xl border border-border/50 p-4 shadow-card"
                >
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                </motion.div>
                {Object.entries(statusConfig).map(([status, config], index) => (
                  <motion.div
                    key={status}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (index + 1) * 0.05 }}
                    className="bg-card rounded-xl border border-border/50 p-4 shadow-card"
                  >
                    <p className="text-sm text-muted-foreground">{config.label}</p>
                    <p className={`text-2xl font-bold ${config.color}`}>
                      {stats[status as keyof typeof stats]}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Revenue Stats */}
            {stats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-card rounded-xl border border-border/50 p-6 shadow-card"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Paid Out</p>
                      <p className="text-2xl font-bold text-foreground">${stats.paidValue.toFixed(2)}</p>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="bg-card rounded-xl border border-border/50 p-6 shadow-card"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Pending Value</p>
                      <p className="text-2xl font-bold text-foreground">
                        ${(stats.totalValue - stats.paidValue).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Filter */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">All Seller Offers</h2>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as OrderStatus | 'all')}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.entries(statusConfig).map(([status, config]) => (
                    <SelectItem key={status} value={status}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Orders Table */}
            <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No orders found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Photo</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Device</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Seller</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Phone</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Offer</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Status</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Date</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {filteredOrders.map((order) => {
                        const status = statusConfig[order.status];
                        const StatusIcon = status.icon;
                        const firstImage = order.images && order.images.length > 0 ? order.images[0] : null;
                        return (
                          <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-6 py-4">
                              {firstImage ? (
                                <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-border">
                                  <img 
                                    src={firstImage} 
                                    alt="Device" 
                                    className="w-full h-full object-cover"
                                  />
                                  {order.images && order.images.length > 1 && (
                                    <span className="absolute bottom-0 right-0 bg-background/80 text-xs px-1 rounded-tl">
                                      +{order.images.length - 1}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                                  <Image className="w-5 h-5 text-muted-foreground" />
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-foreground">{order.brand} {order.model}</p>
                                <p className="text-sm text-muted-foreground">
                                  {order.storage && `${order.storage} • `}{order.condition}
                                </p>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-foreground">{order.profiles?.full_name || 'N/A'}</p>
                                <p className="text-sm text-muted-foreground">{order.profiles?.email}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              {order.profiles?.phone ? (
                                <a 
                                  href={`tel:${order.profiles.phone}`}
                                  className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
                                >
                                  <Phone className="w-4 h-4" />
                                  {order.profiles.phone}
                                </a>
                              ) : (
                                <span className="text-muted-foreground text-sm">Not provided</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-bold text-foreground">${order.quoted_price.toFixed(2)}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon className="w-4 h-4" />
                                {status.label}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {order.status === 'pending' && (
                                  <>
                                    <Button
                                      variant="default"
                                      size="sm"
                                      onClick={() => handleStatusChange(order.id, 'verified')}
                                      disabled={isUpdating}
                                      className="bg-primary hover:bg-primary/90"
                                    >
                                      <Check className="w-4 h-4 mr-1" />
                                      Accept
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleStatusChange(order.id, 'cancelled')}
                                      disabled={isUpdating}
                                      className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                                    >
                                      <X className="w-4 h-4 mr-1" />
                                      Reject
                                    </Button>
                                  </>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    setNotes(order.notes || '');
                                  }}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="purchase-orders">
            <PurchaseOrderManagement />
          </TabsContent>
        </Tabs>
      </main>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Device Photos */}
              {selectedOrder.images && selectedOrder.images.length > 0 && (
                <div className="bg-muted/50 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Image className="w-4 h-4" />
                    Device Photos ({selectedOrder.images.length})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedOrder.images.map((img, idx) => (
                      <a
                        key={idx}
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative aspect-square rounded-lg overflow-hidden border border-border hover:border-primary transition-colors group"
                      >
                        <img
                          src={img}
                          alt={`Device photo ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-1 right-1 bg-background/80 text-xs px-2 py-0.5 rounded">
                          {idx + 1}/{selectedOrder.images!.length}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Device Info */}
              <div className="bg-muted/50 rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-3">Device Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Device</p>
                    <p className="font-medium">{selectedOrder.brand} {selectedOrder.model}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Storage</p>
                    <p className="font-medium">{selectedOrder.storage || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Condition</p>
                    <p className="font-medium">{selectedOrder.condition}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Quoted Price</p>
                    <p className="font-bold text-primary">${selectedOrder.quoted_price.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Seller Contact Info */}
              <div className="bg-muted/50 rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-3">Seller Contact Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedOrder.profiles?.full_name || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a href={`mailto:${selectedOrder.profiles?.email}`} className="text-primary hover:underline">
                      {selectedOrder.profiles?.email}
                    </a>
                  </div>
                  {selectedOrder.profiles?.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <a href={`tel:${selectedOrder.profiles.phone}`} className="text-primary hover:underline font-medium">
                        {selectedOrder.profiles.phone}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Payout Info */}
              {selectedOrder.payout_info && selectedOrder.payout_info.length > 0 && (
                <div className="bg-muted/50 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Payout Information</h3>
                  <div className="space-y-2 text-sm">
                    {selectedOrder.payout_info[0].payment_method === 'paypal' ? (
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                        <span>PayPal: {selectedOrder.payout_info[0].paypal_email}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-muted-foreground" />
                        <span>
                          Bank: {selectedOrder.payout_info[0].bank_name} 
                          (****{selectedOrder.payout_info[0].bank_account_last4})
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Quick Accept/Reject for Pending Orders */}
              {selectedOrder.status === 'pending' && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Quick Actions</h3>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleStatusChange(selectedOrder.id, 'verified')}
                      disabled={isUpdating}
                      className="flex-1 bg-primary hover:bg-primary/90"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Accept Offer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                      disabled={isUpdating}
                      className="flex-1 text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Reject Offer
                    </Button>
                  </div>
                </div>
              )}

              {/* Status Update */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Update Status</h3>
                <div className="flex flex-wrap gap-2">
                  {statusOrder.map((status) => {
                    const config = statusConfig[status];
                    const StatusIcon = config.icon;
                    const isActive = selectedOrder.status === status;
                    return (
                      <Button
                        key={status}
                        variant={isActive ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleStatusChange(selectedOrder.id, status)}
                        disabled={isUpdating || isActive}
                        className={isActive ? 'bg-primary' : ''}
                      >
                        <StatusIcon className="w-4 h-4 mr-1" />
                        {config.label}
                      </Button>
                    );
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                    disabled={isUpdating || selectedOrder.status === 'cancelled'}
                    className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Notes</label>
                  <Textarea
                    placeholder="Add internal notes about this order..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
