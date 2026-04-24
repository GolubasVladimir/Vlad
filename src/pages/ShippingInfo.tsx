import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Truck, Package, Clock, MapPin, Shield, CheckCircle2, AlertCircle, Box, Zap } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const ShippingInfo = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const zones = [
    { city: 'Chișinău', time: '24h', cost: 'GRATUIT', highlight: true },
    { city: 'Bălți, Cahul, Ungheni', time: '1-2 zile', cost: '50 MDL' },
    { city: 'Restul Moldovei', time: '2-3 zile', cost: '70 MDL' },
    { city: 'Comenzi peste 3000 MDL', time: 'Variabil', cost: 'GRATUIT', highlight: true },
  ];

  const steps = [
    { icon: Package, title: 'Comanda procesată', desc: 'Verificăm stocul și pregătim coletul în max 4h lucrătoare.' },
    { icon: Box, title: 'Ambalare premium', desc: 'Cutie dedicată, folie cu bule și sigiliu anti-fraudă.' },
    { icon: Truck, title: 'Predare curier', desc: 'Curierul preia coletul și primești codul de tracking pe email + SMS.' },
    { icon: CheckCircle2, title: 'Livrare la ușă', desc: 'Livrare directă la adresa ta, cu posibilitate de verificare la primire.' },
  ];

  const faqs = [
    { q: 'Pot deschide coletul înainte de plată?', a: 'Da, pentru plata ramburs poți inspecta vizual coletul la primire. Pentru plata online (card), coletul este deja achitat.' },
    { q: 'Ce se întâmplă dacă nu sunt acasă?', a: 'Curierul revine a doua zi sau coletul este lăsat la cel mai apropiat punct de ridicare. Vei primi notificare cu locația și programul.' },
    { q: 'Pot schimba adresa după plasarea comenzii?', a: 'Da, dacă ne contactezi în primele 2 ore după plasare. După expediere, schimbarea adresei nu mai este posibilă.' },
    { q: 'Livrați și sâmbăta?', a: 'Da, în Chișinău livrăm și sâmbăta între 10:00 și 16:00. În restul țării livrările au loc doar în zile lucrătoare.' },
    { q: 'Cum funcționează livrarea pentru vânzători?', a: 'După acceptarea ofertei, primești o etichetă de livrare gratuită pe email. O imprimi, ambalezi dispozitivul și predai coletul la cel mai apropiat punct de ridicare al curierului partener.' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Truck className="w-4 h-4" />
              Info livrare
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Livrare rapidă, sigură, în toată Moldova</h1>
            <p className="text-xl text-muted-foreground">Coletul tău, asigurat și urmărit din momentul în care părăsește depozitul nostru.</p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16">
          <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            <div className="p-6 rounded-2xl border border-border bg-card text-center">
              <Zap className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-bold text-lg mb-1">24h în Chișinău</h3>
              <p className="text-sm text-muted-foreground">Livrare în aceeași zi pentru comenzi până la 14:00</p>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-card text-center">
              <Shield className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-bold text-lg mb-1">100% Asigurat</h3>
              <p className="text-sm text-muted-foreground">Toate coletele sunt asigurate la valoarea integrală</p>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-card text-center">
              <MapPin className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-bold text-lg mb-1">Tracking live</h3>
              <p className="text-sm text-muted-foreground">Urmărești coletul în timp real pe email și SMS</p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Tarife și termene</h2>
          <div className="rounded-3xl border border-border bg-card overflow-hidden">
            <div className="grid grid-cols-3 p-4 bg-muted/50 font-semibold text-sm">
              <div>Zonă</div>
              <div>Termen</div>
              <div>Cost</div>
            </div>
            {zones.map((z) => (
              <div key={z.city} className={`grid grid-cols-3 p-4 border-t border-border items-center ${z.highlight ? 'bg-primary/5' : ''}`}>
                <div className="font-medium">{z.city}</div>
                <div className="text-muted-foreground flex items-center gap-2"><Clock className="w-4 h-4" />{z.time}</div>
                <div className={z.highlight ? 'text-primary font-bold' : 'text-muted-foreground'}>{z.cost}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Cum funcționează</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.title} className="relative p-6 rounded-2xl border border-border bg-card">
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">{i + 1}</div>
                <s.icon className="w-8 h-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-4xl">
          <div className="p-8 rounded-3xl bg-yellow-500/10 border border-yellow-500/20">
            <div className="flex gap-4">
              <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400 shrink-0 mt-1" />
              <div>
                <h3 className="font-bold mb-2">Important de știut</h3>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li>• Verifică integritatea coletului înainte de a semna de primire</li>
                  <li>• Filmează deschiderea coletului dacă observi deteriorări exterioare</li>
                  <li>• Reclamațiile pentru livrare se fac în max 24h de la primire</li>
                  <li>• Pentru livrare sâmbăta în provincii, contactează-ne în prealabil</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Întrebări frecvente</h2>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border border-border rounded-2xl px-6 bg-card">
                <AccordionTrigger className="text-left font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default ShippingInfo;
