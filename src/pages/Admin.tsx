import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package, Clock, CheckCircle, DollarSign, Truck, Search,
  ArrowLeft, Loader2, Users, ShieldCheck, XCircle, Eye,
  ChevronDown, Mail, Phone, CreditCard, Building, ShoppingBag, ShoppingCart,
  Check, X, RotateCcw, MapPin, Wrench
} from 'lucide-react';
import AdminPhotoGallery from '@/components/admin/AdminPhotoGallery';
import { formatPrice } from '@/lib/currency';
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
import ReturnsManagement from '@/components/admin/ReturnsManagement';
import WarrantyManagement from '@/components/admin/WarrantyManagement';
import UserRolesManagement from '@/components/admin/UserRolesManagement';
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
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', label: 'În așteptare' },
  shipped: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Expediat' },
  received: { icon: Package, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Primit' },
  verified: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Acceptat' },
  paid: { icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10', label: 'Plătit' },
  cancelled: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Respins' },
};

const statusOrder: OrderStatus[] = ['pending', 'shipped', 'received', 'verified', 'paid'];

const Admin = () => {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { orders, stats, isLoading, updateStatus, isUpdating } = useAdminOrders();
  const navigate = useNavigate();

  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('pending');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!adminLoading && !isAdmin && user) {
      toast.error('Acces refuzat. Sunt necesare privilegii de administrator.');
      navigate('/dashboard');
    }
  }, [isAdmin, adminLoading, user, navigate]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateStatus({ id: orderId, status: newStatus, notes: notes || undefined });
      toast.success(`Status comandă actualizat: ${statusConfig[newStatus].label}`);
      setSelectedOrder(null);
      setNotes('');
    } catch (error: any) {
      toast.error(error.message || 'Eroare la actualizarea statusului');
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
                <h1 className="text-xl font-bold text-foreground">Panou Admin</h1>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/admin/products')}>
              <ShoppingBag className="w-4 h-4 mr-2" />
              Gestionează Produse
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="seller-offers" className="space-y-6">
          <TabsList className="grid w-full max-w-4xl grid-cols-5">
            <TabsTrigger value="seller-offers" className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Oferte Vânzători
            </TabsTrigger>
            <TabsTrigger value="purchase-orders" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Comenzi Cumpărare
            </TabsTrigger>
            <TabsTrigger value="returns" className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              Retururi
            </TabsTrigger>
            <TabsTrigger value="warranties" className="flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              Garanții
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Utilizatori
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
                  <p className="text-sm text-muted-foreground">Total Comenzi</p>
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
                      <p className="text-sm text-muted-foreground">Total Plătit</p>
                      <p className="text-2xl font-bold text-foreground">{formatPrice(stats.paidValue)}</p>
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
                      <p className="text-sm text-muted-foreground">Valoare în Așteptare</p>
                      <p className="text-2xl font-bold text-foreground">
                        {formatPrice(stats.totalValue - stats.paidValue)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Filter */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Toate Ofertele</h2>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as OrderStatus | 'all')}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filtrează status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toate Statusurile</SelectItem>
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
                  <p className="text-muted-foreground">Nu s-au găsit comenzi</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Foto</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Dispozitiv</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Culoare</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Vânzător</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Telefon</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Ofertă</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Status</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Data</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Acțiuni</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {filteredOrders.map((order) => {
                        const status = statusConfig[order.status];
                        const StatusIcon = status.icon;
                        return (
                          <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-6 py-4">
                              <AdminPhotoGallery 
                                imagePaths={order.images || []} 
                                compact 
                              />
                            </td>
                            <td className="px-6 py-4">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="text-left group"
                              >
                                <p className="font-medium text-foreground group-hover:text-primary group-hover:underline transition-colors">
                                  {order.brand} {order.model}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {order.storage && `${order.storage} • `}{order.condition}
                                </p>
                              </button>
                            </td>
                            <td className="px-6 py-4">
                              {(order as any).color ? (
                                <span className="text-sm font-medium text-foreground">{(order as any).color}</span>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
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
                                <span className="text-muted-foreground text-sm">Nespecificat</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-bold text-foreground">{formatPrice(order.quoted_price)}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon className="w-4 h-4" />
                                {status.label}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString('ro-RO')}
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
                                      Acceptă
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleStatusChange(order.id, 'cancelled')}
                                      disabled={isUpdating}
                                      className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                                    >
                                      <X className="w-4 h-4 mr-1" />
                                      Respinge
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
                                  Vizualizează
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

          <TabsContent value="returns">
            <ReturnsManagement />
          </TabsContent>

          <TabsContent value="warranties">
            <WarrantyManagement />
          </TabsContent>

          <TabsContent value="users">
            <UserRolesManagement />
          </TabsContent>
        </Tabs>
      </main>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalii Comandă</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Device Photos */}
              <AdminPhotoGallery imagePaths={selectedOrder.images || []} />

              {/* Device Info */}
              <div className="bg-muted/50 rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-3">Informații Dispozitiv</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Dispozitiv</p>
                    <p className="font-medium">{selectedOrder.brand} {selectedOrder.model}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Stocare</p>
                    <p className="font-medium">{selectedOrder.storage || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Stare</p>
                    <p className="font-medium">{selectedOrder.condition}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Culoare</p>
                    <p className="font-medium">{(selectedOrder as any).color || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Preț Oferit</p>
                    <p className="font-bold text-primary">{formatPrice(selectedOrder.quoted_price)}</p>
                  </div>
                </div>
              </div>

              {/* Seller Contact Info */}
              <div className="bg-muted/50 rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-3">Informații Contact Vânzător</h3>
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

              {/* Pickup Address */}
              {(selectedOrder as any).shipping_address && (
                <div className="bg-muted/50 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Adresă de ridicare
                  </h3>
                  <div className="text-sm space-y-1">
                    {(selectedOrder as any).shipping_address.address && (
                      <p className="font-medium text-foreground">{(selectedOrder as any).shipping_address.address}</p>
                    )}
                    <p className="text-muted-foreground">
                      {(selectedOrder as any).shipping_address.city}
                      {(selectedOrder as any).shipping_address.zip && ` ${(selectedOrder as any).shipping_address.zip}`}
                    </p>
                    {(selectedOrder as any).shipping_address.country && (
                      <p className="text-xs text-muted-foreground">{(selectedOrder as any).shipping_address.country}</p>
                    )}
                  </div>
                </div>
              )}

              {selectedOrder.payout_info && selectedOrder.payout_info.length > 0 && (
                <div className="bg-muted/50 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Informații Plată</h3>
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
                          Bancă: {selectedOrder.payout_info[0].bank_name} 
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
                  <h3 className="font-semibold text-foreground mb-3">Acțiuni Rapide</h3>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleStatusChange(selectedOrder.id, 'verified')}
                      disabled={isUpdating}
                      className="flex-1 bg-primary hover:bg-primary/90"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Acceptă Oferta
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                      disabled={isUpdating}
                      className="flex-1 text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Respinge Oferta
                    </Button>
                  </div>
                </div>
              )}

              {/* Status Update */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Actualizare Status</h3>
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
                    Anulează
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Note</label>
                  <Textarea
                    placeholder="Adaugă note interne despre această comandă..."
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
