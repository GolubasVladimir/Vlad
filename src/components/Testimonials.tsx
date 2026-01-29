import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const Testimonials = () => {
  const testimonials = [
    {
      name: 'Maria P.',
      role: 'A vândut iPhone 14 Pro',
      avatar: '👩‍💼',
      rating: 5,
      text: 'Proces incredibil de simplu! Am primit 8.000 MDL pentru vechiul meu iPhone și banii au fost în cont în 2 zile. Recomand cu căldură!',
    },
    {
      name: 'Alexandru K.',
      role: 'A vândut MacBook Pro',
      avatar: '👨‍💻',
      rating: 5,
      text: 'Cel mai bun preț pe care l-am găsit. Alte site-uri de buyback ofereau cu 4.000 MDL mai puțin. Eticheta de livrare gratuită a făcut totul super convenabil.',
    },
    {
      name: 'Elena R.',
      role: 'A vândut Samsung S23',
      avatar: '👩‍🎨',
      rating: 5,
      text: 'Am fost sceptică la început, dar chiar și-au respectat promisiunea. Preț corect, plată rapidă, comunicare excelentă.',
    },
  ];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Ce Spun Vânzătorii Noștri
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Alătură-te miilor de vânzători mulțumiți care au încredere în TechFlip
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative bg-card rounded-2xl p-8 border border-border/50 shadow-card hover:shadow-glow transition-shadow duration-300"
            >
              {/* Quote Icon */}
              <div className="absolute -top-4 -right-4 w-10 h-10 rounded-full gradient-primary flex items-center justify-center shadow-soft">
                <Quote className="w-5 h-5 text-primary-foreground" />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 fill-primary text-primary"
                  />
                ))}
              </div>

              {/* Text */}
              <p className="text-foreground leading-relaxed mb-6">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-2xl">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
        >
          {[
            { value: '100K+', label: 'Dispozitive Vândute' },
            { value: '50M+ MDL', label: 'Plătiți Vânzătorilor' },
            { value: '4.9', label: 'Rating Mediu' },
            { value: '48h', label: 'Timp Mediu Plată' },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-3xl sm:text-4xl font-bold text-gradient mb-2">
                {stat.value}
              </p>
              <p className="text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
