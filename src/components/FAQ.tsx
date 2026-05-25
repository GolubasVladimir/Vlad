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
        'După ce primim și verificăm dispozitivul tău, plata este procesată de obicei în 1-2 zile lucrătoare. Poți alege PayPal sau transfer bancar.',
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
    {
      question: 'Cum trimit un produs în garanție?',
      answer:
        'Dacă produsul comandat are nevoie de intervenție în service-ul nostru 🛠️, te rugăm să urmărești pașii de mai jos:\n\n1. Accesezi https://techflip.app/ și te autentifici introducând adresa de e-mail și parola contului tău. În cazul în care nu te poți loga în contul de client pentru că ți-ai uitat parola, o poți reseta oricând utilizând funcția de „Am uitat parola" din pagina de Autentificare.\n\n2. Accesezi secțiunea Panou de control (în colțul din dreapta sus).\n\n3. Mergi în secțiunea Garanțiile Mele și selectezi Trimite în Garanție dedesubtul produsului pe care vrei să îl trimiți la Flip.\n\n4. Urmezi pașii din formularul de garanție (completezi motivul de trimitere în garanție și data de ridicare de la adresa ta a produsului) și apeși butonul verde Trimite în Garanție.\n\n5. Te rugăm să te asiguri că ai orice conturi eliminate de pe dispozitiv (iCloud, Android - Samsung, Huawei sau Xiaomi - sau alte conturi personale), acesta fiind resetat complet din fabrică și că nu ai coduri de acces existente. De asemenea, te rugăm să nu trimiți produsul cu accesorii (huse, încărcătoare, căști etc.)\n\nEste important să detaliezi motivul trimiterii în garanție cât mai mult posibil pentru a îl putea replica în service și pentru ca reparația să fie de succes.\n\nTe asigurăm că facem tot posibilul să soluționăm situația în cel mai scurt timp!\n\nO reparație în service-ul nostru durează în medie 2-10 zile lucrătoare și vom actualiza informația mereu pentru tine, prin SMS.',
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
                <AccordionContent className="text-muted-foreground pb-6 whitespace-pre-line">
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
