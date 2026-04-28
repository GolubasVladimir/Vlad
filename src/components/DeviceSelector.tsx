import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, Sparkles, LogIn, CreditCard, Building, Mail, MapPin, Home, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import DevicePhotoUpload from '@/components/DevicePhotoUpload';
import { formatPrice } from '@/lib/currency';
import {
  deviceCategories,
  conditionOptions,
  calculatePrice,
  isModelSupported,
  getBrandLogo,
  type DeviceCategory,
  type DeviceBrand,
  type DeviceModel,
  type StorageOption,
  type ColorOption,
  type ConditionOption,
} from '@/data/devices';
import {
  getStorageOptionsForModel,
  getColorOptionsForModel,
} from '@/data/deviceSpecs';

type Step = 'category' | 'brand' | 'model' | 'storage' | 'color' | 'condition' | 'offer';

interface Selection {
  category?: DeviceCategory;
  brand?: DeviceBrand;
  model?: DeviceModel;
  storage?: StorageOption;
  color?: ColorOption;
  condition?: ConditionOption;
}

interface DeviceSelectorProps {
  onAuthRequired: () => void;
}

const categoryLabels: Record<string, string> = {
  'Smartphones': 'Telefoane',
  'Tablets': 'Tablete',
  'Laptops': 'Laptopuri',
  'Gaming Consoles': 'Console de Jocuri',
  'Headphones': 'Căști',
  'Cameras': 'Camere',
  'Smartwatches': 'Ceasuri Inteligente',
};

const DeviceSelector = ({ onAuthRequired }: DeviceSelectorProps) => {
  const [step, setStep] = useState<Step>('category');
  const [selection, setSelection] = useState<Selection>({});
  const [devicePhotos, setDevicePhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [iban, setIban] = useState('');
  const [payoutError, setPayoutError] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressError, setAddressError] = useState('');
  const { user } = useAuth();
  const { createOrder, isCreating } = useOrders();
  const { profile, payout, upsertPayout } = useProfile();
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement | null>(null);
  const isFirstRender = useRef(true);

  // Pre-fill payout fields from saved payout_info when available
  useEffect(() => {
    if (payout) {
      if (payout.paypal_email) setPaypalEmail(payout.paypal_email);
      if (payout.bank_account_last4) setIban(payout.bank_account_last4);
    }
  }, [payout]);

  // When the user advances to a new step, keep the selector in view so they
  // don't get scrolled past it onto the testimonials section below.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const target = sectionRef.current ?? document.getElementById('sell');
    if (!target) return;
    // Defer so the new step content lays out before measuring
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [step]);

  const handleCategorySelect = (category: DeviceCategory) => {
    setSelection({ category });
    setStep('brand');
  };

  const handleBrandSelect = (brand: DeviceBrand) => {
    setSelection((prev) => ({ ...prev, brand }));
    setStep('model');
  };

  const handleModelSelect = (model: DeviceModel) => {
    setSelection((prev) => ({ ...prev, model }));
    if (selection.category?.hasStorage) {
      setStep('storage');
    } else {
      setStep('color');
    }
  };

  const handleStorageSelect = (storage: StorageOption) => {
    setSelection((prev) => ({ ...prev, storage }));
    setStep('color');
  };

  const handleColorSelect = (color: ColorOption) => {
    setSelection((prev) => ({ ...prev, color }));
    setStep('condition');
  };

  const handleConditionSelect = (condition: ConditionOption) => {
    setSelection((prev) => ({ ...prev, condition }));
    setStep('offer');
  };

  const handleBack = () => {
    switch (step) {
      case 'brand':
        setStep('category');
        setSelection({});
        break;
      case 'model':
        setStep('brand');
        setSelection((prev) => ({ category: prev.category }));
        break;
      case 'storage':
        setStep('model');
        setSelection((prev) => ({ category: prev.category, brand: prev.brand }));
        break;
      case 'color':
        if (selection.category?.hasStorage) {
          setStep('storage');
          setSelection((prev) => ({
            category: prev.category,
            brand: prev.brand,
            model: prev.model,
          }));
        } else {
          setStep('model');
          setSelection((prev) => ({ category: prev.category, brand: prev.brand }));
        }
        break;
      case 'condition':
        setStep('color');
        setSelection((prev) => ({
          category: prev.category,
          brand: prev.brand,
          model: prev.model,
          storage: prev.storage,
        }));
        break;
      case 'offer':
        setStep('condition');
        setSelection((prev) => ({
          category: prev.category,
          brand: prev.brand,
          model: prev.model,
          storage: prev.storage,
          color: prev.color,
        }));
        break;
    }
  };

  const handleStartOver = () => {
    setStep('category');
    setSelection({});
    setDevicePhotos([]);
    setPhotoError('');
  };

  const handleAcceptOffer = async () => {
    if (!user) {
      onAuthRequired();
      return;
    }

    if (!selection.category || !selection.brand || !selection.model || !selection.condition) {
      return;
    }

    // Validate photo is uploaded
    if (devicePhotos.length === 0) {
      setPhotoError('Te rugăm să încarci cel puțin o fotografie a dispozitivului');
      return;
    }
    setPhotoError('');

    // Validate at least one payout method
    const cleanPaypal = paypalEmail.trim();
    const cleanIban = iban.trim();
    if (!cleanPaypal && !cleanIban) {
      setPayoutError('Completează adresa PayPal sau IBAN-ul pentru a primi plata');
      return;
    }
    setPayoutError('');

    // Validate address fields
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanPostal = postalCode.trim();
    if (!cleanAddress || !cleanCity || !cleanPostal) {
      setAddressError('Completează adresa, localitatea și codul poștal pentru ridicare/livrare');
      return;
    }
    setAddressError('');

    try {
      // Auto-save payout info so it's pre-filled next time
      try {
        await upsertPayout({
          payment_method: cleanPaypal ? 'paypal' : 'bank',
          paypal_email: cleanPaypal || null,
          bank_name: payout?.bank_name ?? null,
          bank_account_last4: cleanIban || null,
        });
      } catch (payoutErr) {
        console.error('Failed to save payout info:', payoutErr);
      }

      await createOrder({
        category: selection.category.name,
        brand: selection.brand.name,
        model: selection.model.name,
        storage: selection.storage?.size ?? null,
        condition: selection.condition.label,
        quoted_price: calculatedPrice,
        images: devicePhotos,
        sellerPhone: profile?.phone ?? '',
        color: selection.color?.name ?? null,
        shippingInfo: {
          address: cleanAddress,
          city: cleanCity,
          zip: cleanPostal,
          country: 'Moldova',
        },
      });
      toast.success('Ofertă trimisă! Verifică panoul de control pentru pașii următori.');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Eroare la trimiterea ofertei');
    }
  };

  const storageModifier = selection.storage?.priceModifier ?? 1;
  const availableStorages = selection.model
    ? getStorageOptionsForModel(selection.model, selection.category?.id)
    : [];
  const minStorageModifier = availableStorages.length > 0
    ? Math.min(...availableStorages.map((s) => s.priceModifier))
    : 1;
  const calculatedPrice =
    selection.model && selection.condition
      ? calculatePrice(
          selection.model.basePrice,
          storageModifier,
          selection.condition.priceModifier,
          minStorageModifier
        )
      : 0;

  const stepTitles: Record<Step, string> = {
    category: 'Selectează Categoria',
    brand: 'Selectează Marca',
    model: 'Alege Modelul',
    storage: 'Selectează Stocare',
    color: 'Selectează Culoarea',
    condition: 'Starea Dispozitivului',
    offer: 'Oferta Ta',
  };

  const totalSteps = selection.category?.hasStorage ? 7 : 6;
  const stepOrder = selection.category?.hasStorage
    ? ['category', 'brand', 'model', 'storage', 'color', 'condition', 'offer']
    : ['category', 'brand', 'model', 'color', 'condition', 'offer'];
  const progress = stepOrder.indexOf(step) + 1;

  return (
    <section id="sell" ref={sectionRef} className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Primește Oferta Instantă
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Selectează detaliile dispozitivului pentru a vedea cât poți primi
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <div className="bg-card rounded-3xl border border-border/50 shadow-card overflow-hidden">
            {/* Progress Bar */}
            <div className="px-8 pt-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Pasul {progress} din {totalSteps}
                </span>
                <span className="text-sm font-medium text-primary">
                  {Math.round((progress / totalSteps) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full gradient-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(progress / totalSteps) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Header */}
            <div className="px-8 py-6 border-b border-border/50">
              <div className="flex items-center gap-4">
                {step !== 'category' && (
                  <button
                    onClick={handleBack}
                    className="p-2 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <h3 className="text-xl font-semibold text-foreground">
                  {stepTitles[step]}
                </h3>
              </div>
            </div>

            {/* Content */}
            <div className="p-8">
              <AnimatePresence mode="wait">
                {step === 'category' && (
                  <motion.div
                    key="category"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
                  >
                    {deviceCategories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleCategorySelect(category)}
                        className="p-6 rounded-2xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 flex flex-col items-center gap-3 group"
                      >
                        <img 
                          src={category.icon} 
                          alt={categoryLabels[category.name] || category.name}
                          className="w-16 h-16 object-contain group-hover:scale-110 transition-transform"
                        />
                        <span className="font-medium text-foreground text-sm text-center">
                          {categoryLabels[category.name] || category.name}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}

                {step === 'brand' && selection.category && (
                  <motion.div
                    key="brand"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
                  >
                    {selection.category.brands.map((brand) => {
                      const brandLogo = getBrandLogo(brand.id);
                      return (
                        <button
                          key={brand.id}
                          onClick={() => handleBrandSelect(brand)}
                          className="p-6 rounded-2xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 flex flex-col items-center gap-3 group"
                        >
                          {brandLogo ? (
                            <img 
                              src={brandLogo} 
                              alt={brand.name}
                              className="w-20 h-16 object-contain group-hover:scale-110 transition-transform"
                            />
                          ) : (
                            <span className="w-12 h-12 flex items-center justify-center text-2xl font-bold text-primary bg-primary/10 rounded-xl group-hover:scale-110 transition-transform">
                              {brand.name.charAt(0)}
                            </span>
                          )}
                          <span className="font-medium text-foreground">
                            {brand.name}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {step === 'model' && selection.brand && (
                  <motion.div
                    key="model"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {/* Minimum supported model notice */}
                    {selection.brand.minSupportedModel && (
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm">
                        <span className="font-medium text-primary">Modele suportate: </span>
                        <span className="text-foreground">{selection.brand.minSupportedModel}</span>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selection.brand.models.map((model) => {
                        const supported = isModelSupported(model);
                        return (
                          <button
                            key={model.id}
                            onClick={() => supported && handleModelSelect(model)}
                            disabled={!supported}
                            className={`p-4 rounded-xl border-2 transition-all duration-200 text-left group ${
                              supported
                                ? 'border-border hover:border-primary bg-background hover:bg-primary/5 cursor-pointer'
                                : 'border-border/50 bg-muted/30 cursor-not-allowed opacity-60'
                            }`}
                          >
                            <span className={`font-medium transition-colors ${
                              supported
                                ? 'text-foreground group-hover:text-primary'
                                : 'text-muted-foreground'
                            }`}>
                              {model.name}
                            </span>
                            {supported ? (
                              <span className="block text-sm text-muted-foreground mt-1">
                                Până la {formatPrice(model.basePrice)}
                              </span>
                            ) : (
                              <span className="block text-xs text-destructive/80 mt-1">
                                {model.unsupportedMessage || 'Nu este suportat'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 'storage' && (
                  <motion.div
                    key="storage"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-4"
                  >
                    {getStorageOptionsForModel(selection.model, selection.category?.id).map((storage) => (
                      <button
                        key={storage.id}
                        onClick={() => handleStorageSelect(storage)}
                        className="p-5 rounded-xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 text-center group"
                      >
                        <span className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                          {storage.size}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}

                {step === 'color' && (
                  <motion.div
                    key="color"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-3 sm:grid-cols-4 gap-4"
                  >
                    {getColorOptionsForModel(selection.model, selection.category?.id).map((color) => (
                      <button
                        key={color.id}
                        onClick={() => handleColorSelect(color)}
                        className="p-4 rounded-xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 flex flex-col items-center gap-3 group"
                      >
                        <div 
                          className="w-10 h-10 rounded-full border-2 border-border group-hover:border-primary transition-colors shadow-sm"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors text-center">
                          {color.name}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}

                {step === 'condition' && (
                  <motion.div
                    key="condition"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 gap-3"
                  >
                    {conditionOptions.map((condition) => (
                      <button
                        key={condition.id}
                        onClick={() => handleConditionSelect(condition)}
                        className="p-5 rounded-xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 text-left group flex items-center gap-4"
                      >
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                          <span className="text-xl">
                            {condition.id === 'like-new' && '✨'}
                            {condition.id === 'excellent' && '👍'}
                            {condition.id === 'good' && '👌'}
                            {condition.id === 'fair' && '🔧'}
                            {condition.id === 'poor' && '💔'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <span className="font-semibold text-foreground group-hover:text-primary transition-colors block">
                            {condition.label}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {condition.description}
                          </span>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}

                {step === 'offer' && (
                  <motion.div
                    key="offer"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-primary">
                          Oferta Ta Este Gata!
                        </span>
                      </div>

                      <div className="mb-6">
                        <p className="text-muted-foreground mb-2">
                          {selection.brand?.name} {selection.model?.name}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                          {selection.storage ? `${selection.storage.size} • ` : ''}
                          {selection.color && (
                            <>
                              <span 
                                className="inline-block w-3 h-3 rounded-full border border-border"
                                style={{ backgroundColor: selection.color.hex }}
                              />
                              {selection.color.name} • 
                            </>
                          )}
                          {selection.condition?.label}
                        </p>
                      </div>

                      <div className="mb-6">
                        <motion.div
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                          className="text-6xl sm:text-7xl font-bold text-gradient mb-2"
                        >
                          {formatPrice(calculatedPrice)}
                        </motion.div>
                        <p className="text-muted-foreground">
                          Valoarea estimată pentru dispozitivul tău
                        </p>
                      </div>
                    </div>

                    {/* Photo Upload Section - Required */}
                    {user && (
                      <div className={`bg-muted/30 rounded-xl p-4 border ${photoError ? 'border-destructive' : 'border-border/50'}`}>
                        <DevicePhotoUpload
                          onPhotosUploaded={(urls) => {
                            setDevicePhotos(urls);
                            if (urls.length > 0) setPhotoError('');
                          }}
                          maxPhotos={5}
                        />
                        {photoError && (
                          <p className="text-sm text-destructive mt-2">{photoError}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          <span className="text-destructive">*</span> Cel puțin o fotografie este obligatorie
                        </p>
                      </div>
                    )}

                    {/* Payout method - at least one required */}
                    {user && (
                      <div className={`bg-muted/30 rounded-xl p-4 border space-y-4 ${payoutError ? 'border-destructive' : 'border-border/50'}`}>
                        <div>
                          <h4 className="font-semibold text-foreground mb-1">Cum vrei să primești plata?</h4>
                          <p className="text-xs text-muted-foreground">
                            <span className="text-destructive">*</span> Completează cel puțin una dintre opțiuni. O vom salva pentru data viitoare.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="paypalEmail" className="flex items-center gap-2 text-sm">
                            <CreditCard className="w-4 h-4 text-primary" />
                            Email PayPal
                          </Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              id="paypalEmail"
                              type="email"
                              placeholder="adresa@paypal.com"
                              value={paypalEmail}
                              onChange={(e) => {
                                setPaypalEmail(e.target.value);
                                if (e.target.value.trim() || iban.trim()) setPayoutError('');
                              }}
                              className="pl-9"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="iban" className="flex items-center gap-2 text-sm">
                            <Building className="w-4 h-4 text-primary" />
                            IBAN (transfer bancar)
                          </Label>
                          <Input
                            id="iban"
                            type="text"
                            placeholder="MD24AG000225100013104168"
                            maxLength={34}
                            value={iban}
                            onChange={(e) => {
                              const v = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
                              setIban(v);
                              if (v.trim() || paypalEmail.trim()) setPayoutError('');
                            }}
                          />
                        </div>

                        {payoutError && (
                          <p className="text-sm text-destructive">{payoutError}</p>
                        )}
                      </div>
                    )}

                    {/* Address - required */}
                    {user && (
                      <div className={`bg-muted/30 rounded-xl p-4 border space-y-4 ${addressError ? 'border-destructive' : 'border-border/50'}`}>
                        <div>
                          <h4 className="font-semibold text-foreground mb-1">Adresa de ridicare</h4>
                          <p className="text-xs text-muted-foreground">
                            <span className="text-destructive">*</span> Vom folosi această adresă pentru ridicarea dispozitivului.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="address" className="flex items-center gap-2 text-sm">
                            <Home className="w-4 h-4 text-primary" />
                            Adresă (stradă, număr, bloc, ap.)
                          </Label>
                          <div className="relative">
                            <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              id="address"
                              type="text"
                              placeholder="Str. Ștefan cel Mare 1, ap. 5"
                              value={address}
                              onChange={(e) => {
                                setAddress(e.target.value);
                                if (e.target.value.trim() && city.trim() && postalCode.trim()) setAddressError('');
                              }}
                              className="pl-9"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="city" className="flex items-center gap-2 text-sm">
                              <MapPin className="w-4 h-4 text-primary" />
                              Localitate
                            </Label>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="city"
                                type="text"
                                placeholder="Chișinău"
                                value={city}
                                onChange={(e) => {
                                  setCity(e.target.value);
                                  if (address.trim() && e.target.value.trim() && postalCode.trim()) setAddressError('');
                                }}
                                className="pl-9"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="postalCode" className="flex items-center gap-2 text-sm">
                              <Hash className="w-4 h-4 text-primary" />
                              Cod poștal
                            </Label>
                            <div className="relative">
                              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="postalCode"
                                type="text"
                                placeholder="MD-2001"
                                value={postalCode}
                                onChange={(e) => {
                                  setPostalCode(e.target.value);
                                  if (address.trim() && city.trim() && e.target.value.trim()) setAddressError('');
                                }}
                                className="pl-9"
                              />
                            </div>
                          </div>
                        </div>

                        {addressError && (
                          <p className="text-sm text-destructive">{addressError}</p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button
                        variant="hero"
                        size="xl"
                        className="group"
                        onClick={handleAcceptOffer}
                        disabled={isCreating}
                      >
                        {user ? (
                          <>
                            <Check className="w-5 h-5" />
                            Acceptă Oferta
                          </>
                        ) : (
                          <>
                            <LogIn className="w-5 h-5" />
                            Autentifică-te pentru a Accepta
                          </>
                        )}
                      </Button>
                      <Button
                        variant="hero-outline"
                        size="lg"
                        onClick={handleStartOver}
                      >
                        Încearcă Alt Dispozitiv
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default DeviceSelector;
