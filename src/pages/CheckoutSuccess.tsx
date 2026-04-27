import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/contexts/CartContext';
import { formatPrice } from '@/lib/currency';

const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [verifying, setVerifying] = useState(true);
  const [orderDetails, setOrderDetails] = useState<{
    id: string;
    total: number;
    items: Array<{ name: string; quantity: number; price: number; battery_option?: string; battery_fee?: number }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    
    if (!sessionId) {
      setError('Nu s-a găsit ID-ul sesiunii');
      setVerifying(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('verify-payment', {
          body: { sessionId },
        });

        if (error) throw error;

        if (data.success && data.order) {
          setOrderDetails({
            id: data.order.id,
            total: data.order.total_amount,
            items: data.order.items,
          });
          clearCart();
        } else {
          setError(data.message || 'Verificarea plății a eșuat');
        }
      } catch (err: unknown) {
        console.error('Verification error:', err);
        setError(err instanceof Error ? err.message : 'Eroare la verificarea plății');
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams, clearCart]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          {verifying ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Se verifică plata...
              </h2>
              <p className="text-muted-foreground">
                Te rugăm să aștepți în timp ce confirmăm comanda.
              </p>
            </motion.div>
          ) : error ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Ceva nu a mers bine
              </h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button onClick={() => navigate('/products')}>
                Înapoi la Magazin
              </Button>
            </motion.div>
          ) : orderDetails ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-primary" />
              </div>
              
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Comandă Confirmată! 🎉
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Îți mulțumim pentru achiziție. Îți vom trimite actualizări despre livrare pe email.
              </p>

              <div className="bg-card border border-border/50 rounded-2xl p-6 mb-8 text-left">
                <h3 className="font-semibold text-foreground mb-4">Sumar Comandă</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  ID Comandă: <span className="font-mono text-foreground">#{orderDetails.id.slice(0, 8).toUpperCase()}</span>
                </p>
                
                <div className="space-y-3 mb-4">
                  {orderDetails.items.map((item, index) => {
                    const batteryFee = Number(item.battery_fee || 0);
                    const hasNewBattery = item.battery_option === 'new' && batteryFee > 0;
                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-medium text-foreground">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                        {hasNewBattery && (
                          <div className="flex justify-between text-xs pl-3">
                            <span className="text-muted-foreground">
                              🔋 Baterie nouă × {item.quantity}
                            </span>
                            <span className="font-medium text-foreground">
                              +{formatPrice(batteryFee * item.quantity)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                <div className="border-t border-border pt-4 flex justify-between">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="text-xl font-bold text-foreground">
                    {formatPrice(orderDetails.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  className="gap-2"
                >
                  Vezi Comenzile Mele
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="hero"
                  onClick={() => navigate('/products')}
                >
                  Continuă Cumpărăturile
                </Button>
              </div>
            </motion.div>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CheckoutSuccess;
