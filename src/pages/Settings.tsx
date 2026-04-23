import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, Phone, Mail, Building, DollarSign, 
  Save, ArrowLeft, Loader2, CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Settings = () => {
  const { user, loading: authLoading } = useAuth();
  const { profile, payout, isLoading, updateProfile, upsertPayout, isUpdating } = useProfile();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'bank'>('paypal');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountLast4, setBankAccountLast4] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? '');
      setPhone(profile.phone ?? '');
    }
    if (payout) {
      setPaymentMethod(payout.payment_method);
      setPaypalEmail(payout.paypal_email ?? '');
      setBankName(payout.bank_name ?? '');
      setBankAccountLast4(payout.bank_account_last4 ?? '');
    }
  }, [profile, payout]);

  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        full_name: fullName,
        phone: phone || null,
      });
      toast.success('Profil actualizat cu succes!');
    } catch (error: any) {
      toast.error(error.message || 'Eroare la actualizarea profilului');
    }
  };

  const handleSavePayout = async () => {
    const hasPaypal = paypalEmail.trim().length > 0;
    const hasBank = bankAccountLast4.trim().length > 0;

    if (!hasPaypal && !hasBank) {
      toast.error('Completează cel puțin un IBAN sau o adresă PayPal');
      return;
    }

    try {
      await upsertPayout({
        // Legacy field — keep set to a valid enum; preferred method is whichever has data
        payment_method: hasPaypal ? 'paypal' : 'bank',
        paypal_email: hasPaypal ? paypalEmail.trim() : null,
        bank_name: hasBank ? (bankName.trim() || null) : null,
        bank_account_last4: hasBank ? bankAccountLast4.trim() : null,
      });
      toast.success('Preferințe de plată salvate!');
    } catch (error: any) {
      toast.error(error.message || 'Eroare la salvarea preferințelor de plată');
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Setări</h1>
              <p className="text-muted-foreground">Gestionează profilul și preferințele de plată</p>
            </div>
          </div>

          {/* Profile Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl border border-border/50 p-6 shadow-card mb-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Informații Profil</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={user?.email ?? ''}
                    className="pl-10"
                    disabled
                  />
                </div>
                <p className="text-xs text-muted-foreground">Email-ul nu poate fi schimbat</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Nume Complet</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Ion Popescu"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Număr de Telefon</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+373 60 123 456"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Button onClick={handleSaveProfile} disabled={isUpdating} className="w-full sm:w-auto">
                {isUpdating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Salvează Profilul
              </Button>
            </div>
          </motion.div>

          {/* Payout Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl border border-border/50 p-6 shadow-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Preferințe Plată</h2>
            </div>

            <div className="space-y-6">
              <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 text-sm text-foreground">
                Completează cel puțin una dintre opțiunile de mai jos (PayPal sau IBAN). Vom folosi datele introduse pentru a-ți transfera sumele datorate.
              </div>

              {/* PayPal */}
              <div className="space-y-2">
                <Label htmlFor="paypalEmail" className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  Email PayPal
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="paypalEmail"
                    type="email"
                    placeholder="adresa@paypal.com"
                    value={paypalEmail}
                    onChange={(e) => setPaypalEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Bank / IBAN */}
              <div className="space-y-4 pt-2 border-t border-border/50">
                <Label className="flex items-center gap-2 pt-2">
                  <Building className="w-4 h-4 text-primary" />
                  Transfer Bancar (IBAN)
                </Label>
                <div className="space-y-2">
                  <Label htmlFor="bankName" className="text-sm text-muted-foreground font-normal">Numele Băncii (opțional)</Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="bankName"
                      type="text"
                      placeholder="Moldova Agroindbank, Victoriabank, etc."
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankAccount" className="text-sm text-muted-foreground font-normal">IBAN</Label>
                  <Input
                    id="bankAccount"
                    type="text"
                    placeholder="MD24AG000225100013104168"
                    maxLength={34}
                    value={bankAccountLast4}
                    onChange={(e) => setBankAccountLast4(e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase())}
                  />
                  <p className="text-xs text-muted-foreground">
                    Introduceți codul IBAN complet al contului dumneavoastră bancar.
                  </p>
                </div>
              </div>

              <Button onClick={handleSavePayout} disabled={isUpdating} className="w-full sm:w-auto">
                {isUpdating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Salvează Preferințele de Plată
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Settings;
