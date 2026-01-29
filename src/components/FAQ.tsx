import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQ = () => {
  const faqs = [
    {
      question: 'Cum este determinat prețul pentru dispozitivul meu?',
      answer:
        'Algoritmul nostru de prețuri ia în considerare modelul dispozitivului, capacitatea de stocare, starea și cererea curentă pe piață. Actualizăm prețurile zilnic pentru a ne asigura că primești o ofertă corectă și competitivă.',
    },
    {
      question: 'Livrarea este chiar gratuită?',
      answer:
        'Da! După ce accepți oferta noastră, îți trimitem pe email o etichetă de expediere prepaid. Trebuie doar să împachetezi dispozitivul în siguranță și să-l predai la orice locație de curierat autorizată.',
    },
    {
      question: 'Cât durează să primesc plata?',
      answer:
        'După ce primim și verificăm dispozitivul tău, plata este procesată de obicei în 1-2 zile lucrătoare. Poți alege PayPal, transfer bancar sau cec.',
    },
    {
      question: 'Ce se întâmplă dacă starea dispozitivului diferă de cea declarată?',
      answer:
        'Dacă starea diferă de cea descrisă, îți vom trimite o ofertă revizuită. Poți accepta noul preț sau să-ți returnăm dispozitivul gratuit.',
    },
    {
      question: 'Acceptați dispozitive cu ecran crăpat?',
      answer:
        'Da! Acceptăm dispozitive în toate stările, inclusiv cele cu ecrane crăpate. Selectează starea "Slabă" când ceri oferta și vom lua asta în considerare la preț.',
    },
    {
      question: 'Ar trebui să resetez dispozitivul înainte de trimitere?',
      answer:
        'Da, te rugăm să faci backup la date și să resetezi dispozitivul la setările din fabrică înainte de expediere. De asemenea, asigură-te că dezactivezi orice blocări de activare (cum ar fi Find My iPhone) și scoți cartela SIM.',
    },
  ];

  return (
    <section id="faq" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Întrebări Frecvente
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ai întrebări? Avem răspunsuri
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card rounded-2xl border border-border/50 px-6 overflow-hidden shadow-card data-[state=open]:shadow-glow transition-shadow duration-300"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;
