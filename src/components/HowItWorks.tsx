import { motion } from 'framer-motion';
import { Smartphone, DollarSign, Truck, CreditCard } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: Smartphone,
      title: 'Selectează Dispozitivul',
      description: 'Spune-ne despre marca, modelul, capacitatea și starea dispozitivului tău.',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: DollarSign,
      title: 'Primește Oferta Instant',
      description: 'Primești o ofertă corectă și competitivă în câteva secunde. Fără negocieri.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: Truck,
      title: 'Livrare Gratuită',
      description: 'Îți trimitem o etichetă de expediere prepaid. Doar împachetează și predă coletul.',
      color: 'from-violet-500 to-purple-500',
    },
    {
      icon: CreditCard,
      title: 'Primești Banii Rapid',
      description: 'După verificare, primești plata în 1-2 zile lucrătoare.',
      color: 'from-orange-500 to-amber-500',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Cum Funcționează
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Vânzarea dispozitivului tău este ușoară ca 1-2-3-4. Fără procese complicate, fără taxe ascunse.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-full h-0.5 bg-gradient-to-r from-border to-transparent" />
              )}

              <div className="relative bg-card rounded-2xl p-8 border border-border/50 shadow-card hover:shadow-glow transition-shadow duration-300 group">
                {/* Step Number */}
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shadow-soft">
                  {index + 1}
                </div>

                {/* Icon */}
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <step.icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
