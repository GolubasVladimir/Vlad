import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  brands,
  storageOptions,
  conditionOptions,
  calculatePrice,
  type DeviceBrand,
  type DeviceModel,
  type StorageOption,
  type ConditionOption,
} from '@/data/devices';

type Step = 'brand' | 'model' | 'storage' | 'condition' | 'offer';

interface Selection {
  brand?: DeviceBrand;
  model?: DeviceModel;
  storage?: StorageOption;
  condition?: ConditionOption;
}

const DeviceSelector = () => {
  const [step, setStep] = useState<Step>('brand');
  const [selection, setSelection] = useState<Selection>({});

  const handleBrandSelect = (brand: DeviceBrand) => {
    setSelection({ brand });
    setStep('model');
  };

  const handleModelSelect = (model: DeviceModel) => {
    setSelection((prev) => ({ ...prev, model }));
    setStep('storage');
  };

  const handleStorageSelect = (storage: StorageOption) => {
    setSelection((prev) => ({ ...prev, storage }));
    setStep('condition');
  };

  const handleConditionSelect = (condition: ConditionOption) => {
    setSelection((prev) => ({ ...prev, condition }));
    setStep('offer');
  };

  const handleBack = () => {
    switch (step) {
      case 'model':
        setStep('brand');
        setSelection({});
        break;
      case 'storage':
        setStep('model');
        setSelection((prev) => ({ brand: prev.brand }));
        break;
      case 'condition':
        setStep('storage');
        setSelection((prev) => ({ brand: prev.brand, model: prev.model }));
        break;
      case 'offer':
        setStep('condition');
        setSelection((prev) => ({
          brand: prev.brand,
          model: prev.model,
          storage: prev.storage,
        }));
        break;
    }
  };

  const handleStartOver = () => {
    setStep('brand');
    setSelection({});
  };

  const calculatedPrice =
    selection.model && selection.storage && selection.condition
      ? calculatePrice(
          selection.model.basePrice,
          selection.storage.priceModifier,
          selection.condition.priceModifier
        )
      : 0;

  const stepTitles: Record<Step, string> = {
    brand: 'Select Your Brand',
    model: 'Choose Your Model',
    storage: 'Select Storage',
    condition: 'Device Condition',
    offer: 'Your Offer',
  };

  const progress = ['brand', 'model', 'storage', 'condition', 'offer'].indexOf(step) + 1;

  return (
    <section id="sell" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Get Your Instant Quote
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Select your device details to see how much you can get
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
                  Step {progress} of 5
                </span>
                <span className="text-sm font-medium text-primary">
                  {Math.round((progress / 5) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full gradient-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(progress / 5) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Header */}
            <div className="px-8 py-6 border-b border-border/50">
              <div className="flex items-center gap-4">
                {step !== 'brand' && (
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
                {step === 'brand' && (
                  <motion.div
                    key="brand"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-4"
                  >
                    {brands.map((brand) => (
                      <button
                        key={brand.id}
                        onClick={() => handleBrandSelect(brand)}
                        className="p-6 rounded-2xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 flex flex-col items-center gap-3 group"
                      >
                        <span className="text-4xl group-hover:scale-110 transition-transform">
                          {brand.logo}
                        </span>
                        <span className="font-medium text-foreground">
                          {brand.name}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}

                {step === 'model' && selection.brand && (
                  <motion.div
                    key="model"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    {selection.brand.models.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => handleModelSelect(model)}
                        className="p-4 rounded-xl border-2 border-border hover:border-primary bg-background hover:bg-primary/5 transition-all duration-200 text-left group"
                      >
                        <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                          {model.name}
                        </span>
                        <span className="block text-sm text-muted-foreground mt-1">
                          Up to ${model.basePrice}
                        </span>
                      </button>
                    ))}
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
                    {storageOptions.map((storage) => (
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
                    className="text-center"
                  >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-primary">
                        Your Quote is Ready!
                      </span>
                    </div>

                    <div className="mb-6">
                      <p className="text-muted-foreground mb-2">
                        {selection.brand?.name} {selection.model?.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {selection.storage?.size} • {selection.condition?.label}
                      </p>
                    </div>

                    <div className="mb-8">
                      <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                        className="text-6xl sm:text-7xl font-bold text-gradient mb-2"
                      >
                        ${calculatedPrice}
                      </motion.div>
                      <p className="text-muted-foreground">
                        Estimated value for your device
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button variant="hero" size="xl" className="group">
                        <Check className="w-5 h-5" />
                        Accept Offer
                      </Button>
                      <Button
                        variant="hero-outline"
                        size="lg"
                        onClick={handleStartOver}
                      >
                        Try Another Device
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
