import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ArrowLeft, Trash2, Eye, EyeOff, Images, Smartphone, Tag, Palette, Search, ArrowUpAZ, ArrowDownAZ, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { productCategories, getCategoryLabel } from '@/data/categories';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductForm from '@/components/admin/ProductForm';
import { EditableCell, EditableImageCell } from '@/components/admin/EditableCell';
import MultiImageUpload from '@/components/admin/MultiImageUpload';
import ProductUnitsManager from '@/components/admin/ProductUnitsManager';
import ProductVariantsManager from '@/components/admin/ProductVariantsManager';
import ColorImagesManager from '@/components/admin/ColorImagesManager';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from '@/hooks/useAdmin';
import { useAllProducts, useUpdateProduct, useDeleteProduct, type Product } from '@/hooks/useProducts';
import { useAvailableUnitsCount } from '@/hooks/useProductUnits';

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  used: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const AdminProducts = () => {
  const { user, loading } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { data: products, isLoading: productsLoading } = useAllProducts();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const navigate = useNavigate();
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [unitsProduct, setUnitsProduct] = useState<Product | null>(null);
  const [variantsProduct, setVariantsProduct] = useState<Product | null>(null);
  const [colorImagesProduct, setColorImagesProduct] = useState<Product | null>(null);
  const { data: unitCounts } = useAvailableUnitsCount();

  // Filters
  const [searchName, setSearchName] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterBrand, setFilterBrand] = useState<string>('all');
  const [sortDir, setSortDir] = useState<'asc' | 'desc' | null>(null);

  const availableBrands = useMemo(() => {
    if (!products) return [];
    return Array.from(new Set(products.map((p) => p.brand))).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let result = products.filter((p) => {
      if (searchName && !p.name.toLowerCase().includes(searchName.toLowerCase())) return false;
      if (filterCategory !== 'all' && p.category !== filterCategory) return false;
      if (filterBrand !== 'all' && p.brand !== filterBrand) return false;
      return true;
    });
    if (sortDir) {
      const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
      result = [...result].sort((a, b) =>
        sortDir === 'asc' ? collator.compare(a.name, b.name) : collator.compare(b.name, a.name)
      );
    }
    return result;
  }, [products, searchName, filterCategory, filterBrand, sortDir]);

  const hasFilters = searchName || filterCategory !== 'all' || filterBrand !== 'all' || sortDir;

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

  const getImageCount = (product: Product) => {
    const images = [
      ...(product.image_url ? [product.image_url] : []),
      ...(product.images || []),
    ].filter((img, idx, arr) => arr.indexOf(img) === idx);
    return images.length;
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
                <h1 className="text-3xl font-bold text-foreground">Gestionare Produse</h1>
                <p className="text-muted-foreground">Apasă pe orice celulă pentru a edita</p>
              </div>
            </div>
            <ProductForm />
          </div>

          {/* Filters Bar */}
          <div className="bg-card rounded-xl border border-border/50 p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Caută după nume (ex: iPhone)..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Categorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toate categoriile</SelectItem>
                {productCategories.map((cat) => (
                  <SelectItem key={cat.name} value={cat.name}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterBrand} onValueChange={setFilterBrand}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Brand" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toate brandurile</SelectItem>
                {availableBrands.map((brand) => (
                  <SelectItem key={brand} value={brand}>
                    {brand}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() =>
                setSortDir(sortDir === 'asc' ? 'desc' : sortDir === 'desc' ? null : 'asc')
              }
              className="gap-2"
              title="Sortează după nume"
            >
              {sortDir === 'desc' ? (
                <ArrowDownAZ className="w-4 h-4" />
              ) : (
                <ArrowUpAZ className="w-4 h-4" />
              )}
              Nume {sortDir === 'asc' ? '↑' : sortDir === 'desc' ? '↓' : ''}
            </Button>
            {hasFilters && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearchName('');
                  setFilterCategory('all');
                  setFilterBrand('all');
                  setSortDir(null);
                }}
                title="Resetează filtrele"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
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
              filteredProducts.length === 0 ? (
                <div className="p-12 text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">Niciun rezultat</h3>
                  <p className="text-muted-foreground">Niciun produs nu corespunde filtrelor selectate</p>
                </div>
              ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[140px] min-w-[140px]">Imagine</TableHead>
                      <TableHead className="min-w-[150px]">Nume</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Categorie</TableHead>
                      <TableHead>Stare</TableHead>
                      <TableHead>Stocare</TableHead>
                      <TableHead>Culoare</TableHead>
                      <TableHead>Preț</TableHead>
                      <TableHead className="min-w-[200px]">Descriere</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-center">Variante</TableHead>
                      <TableHead className="text-center">Foto/Culoare</TableHead>
                      <TableHead className="text-center">IMEI / Stoc</TableHead>
                      <TableHead className="text-right">Acțiuni</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-2 flex-nowrap">
                            <EditableImageCell product={product} />
                            <div className="relative shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => setSelectedProduct(product)}
                                title="Gestionează toate imaginile"
                              >
                                <Images className="w-4 h-4" />
                              </Button>
                              {getImageCount(product) > 1 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] rounded-full flex items-center justify-center pointer-events-none">
                                  {getImageCount(product)}
                                </span>
                              )}
                            </div>
                          </div>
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
                            {product.is_active ? 'Activ' : 'Inactiv'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setVariantsProduct(product)}
                            className="gap-1.5"
                          >
                            <Tag className="w-3.5 h-3.5" />
                            <span className="text-xs">Editează</span>
                          </Button>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setColorImagesProduct(product)}
                            className="gap-1.5"
                          >
                            <Palette className="w-3.5 h-3.5" />
                            <span className="text-xs">Editează</span>
                          </Button>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setUnitsProduct(product)}
                            className="gap-1.5"
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                            {unitCounts?.[product.id] ? (
                              <span className="text-xs">
                                <span className="text-emerald-600 font-bold">{unitCounts[product.id].available}</span>
                                <span className="text-muted-foreground">/{unitCounts[product.id].total}</span>
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">0</span>
                            )}
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleActive(product.id, product.is_active)}
                              title={product.is_active ? 'Ascunde produsul' : 'Afișează produsul'}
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
              )
            ) : (
              <div className="p-12 text-center">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Niciun produs încă</h3>
                <p className="text-muted-foreground mb-6">
                  Începe prin adăugarea primului produs
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Multi-Image Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gestionare Imagini - {selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <Tabs defaultValue="general" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="general">Imagini generale</TabsTrigger>
                <TabsTrigger value="by-color">
                  <Palette className="w-3.5 h-3.5 mr-1.5" />
                  Foto per culoare
                </TabsTrigger>
              </TabsList>
              <TabsContent value="general" className="mt-4">
                <MultiImageUpload
                  product={selectedProduct}
                  onClose={() => setSelectedProduct(null)}
                />
              </TabsContent>
              <TabsContent value="by-color" className="mt-4">
                <ColorImagesManager product={selectedProduct} />
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Product Units (IMEI) Dialog */}
      <Dialog open={!!unitsProduct} onOpenChange={() => setUnitsProduct(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Inventar IMEI - {unitsProduct?.name}</DialogTitle>
          </DialogHeader>
          {unitsProduct && <ProductUnitsManager product={unitsProduct} />}
        </DialogContent>
      </Dialog>

      <ProductVariantsManager
        product={variantsProduct}
        open={!!variantsProduct}
        onOpenChange={(o) => !o && setVariantsProduct(null)}
      />

      {/* Per-color image gallery dialog */}
      <Dialog open={!!colorImagesProduct} onOpenChange={() => setColorImagesProduct(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Imagini per culoare — {colorImagesProduct?.name}</DialogTitle>
          </DialogHeader>
          {colorImagesProduct && <ColorImagesManager product={colorImagesProduct} />}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default AdminProducts;
