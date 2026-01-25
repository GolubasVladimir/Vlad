import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ArrowLeft, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductForm from '@/components/admin/ProductForm';
import { EditableCell, EditableImageCell } from '@/components/admin/EditableCell';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from '@/hooks/useAdmin';
import { useAllProducts, useUpdateProduct, useDeleteProduct } from '@/hooks/useProducts';

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700',
  used: 'bg-amber-100 text-amber-700',
};

const AdminProducts = () => {
  const { user, loading } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { data: products, isLoading: productsLoading } = useAllProducts();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !adminLoading && (!user || !isAdmin)) {
      navigate('/');
    }
  }, [user, loading, isAdmin, adminLoading, navigate]);

  if (loading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    await updateProduct.mutateAsync({ id, is_active: !currentStatus });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this product?')) {
      await deleteProduct.mutateAsync(id);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Product Management</h1>
                <p className="text-muted-foreground">Click any cell to edit inline</p>
              </div>
            </div>
            <ProductForm />
          </div>

          {/* Products Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden"
          >
            {productsLoading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : products && products.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Image</TableHead>
                      <TableHead className="min-w-[150px]">Name</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Condition</TableHead>
                      <TableHead>Storage</TableHead>
                      <TableHead>Color</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead className="min-w-[200px]">Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <EditableImageCell product={product} />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="name" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="brand" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="category" type="select" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="condition" type="select" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="storage" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="color" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="price" type="number" />
                        </TableCell>
                        <TableCell>
                          <EditableCell product={product} field="description" type="textarea" />
                        </TableCell>
                        <TableCell>
                          <Badge variant={product.is_active ? 'default' : 'outline'}>
                            {product.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleActive(product.id, product.is_active)}
                              title={product.is_active ? 'Hide product' : 'Show product'}
                            >
                              {product.is_active ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(product.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="p-12 text-center">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No products yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start by adding your first product
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminProducts;
