import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import AuthModal from "@/components/AuthModal";
import {
  Search,
  ShoppingBag,
  Truck,
  CreditCard,
  Shield,
  RotateCcw,
  Smartphone,
  MessageCircle,
  Mail,
  Phone,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const HelpCenter = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const categories = [
    { icon: ShoppingBag, title: "Cumpărare", desc: "Comenzi, plăți, produse" },
    { icon: Smartphone, title: "Vânzare", desc: "Buyback, evaluări, plată" },
    { icon: Truck, title: "Livrare", desc: "Termene, costuri, urmărire" },
    { icon: RotateCcw, title: "Returnări", desc: "Politica de retur 14 zile" },
    { icon: Shield, title: "Garanție", desc: "Acoperire 12 luni" },
    { icon: CreditCard, title: "Plăți", desc: "Card, virament, rate" },
  ];

  const faqs = [
    {
      q: "Cum vând un dispozitiv pe TechFlip?",
      a: "Selectează marca și modelul din pagina principală, descrie starea (zgârieturi, funcționalitate baterie, etc.), încarcă fotografii. Primești o ofertă instant. Dacă o accepți, primești etichetă de livrare gratuită pe email. După verificare (24-48h), banii ajung în contul tău.",
    },
    {
      q: "Cât de sigure sunt produsele recondiționate?",
      a: "Fiecare dispozitiv trece prin 40+ verificări tehnice: ecran, baterie, camere, butoane, conectivitate, software. Dacă un component nu îndeplinește standardul, este înlocuit cu piese originale sau certificate.",
    },
    {
      q: "Care este politica de retur?",
      a: "Ai 14 zile calendaristice de la primire pentru a returna produsul fără motiv. Banii sunt returnați integral în 5-7 zile lucrătoare după primirea coletului în starea originală.",
    },
    {
      q: "Cât durează livrarea?",
      a: "Chișinău: 24h cu livrare gratuită. Restul Moldovei: 1-3 zile lucrătoare prin curier. Vei primi cod de tracking imediat ce comanda este expediată.",
    },
    {
      q: "Ce metode de plată acceptați?",
      a: "Card bancar (Visa, Mastercard, Maestro), transfer bancar și plată la livrare în Chișinău. Toate plățile sunt procesate securizat prin Stripe.",
    },
    {
      q: "Garanția acoperă defectele de baterie?",
      a: "Da. Garanția de 12 luni acoperă toate defectele de fabricație și componentele recondiționate, inclusiv bateria. Excepție: daune fizice cauzate de utilizator.",
    },
    {
      q: "Pot vinde un dispozitiv cu ecran spart?",
      a: 'Da, acceptăm dispozitive în orice stare. Prețul oferit va reflecta starea reală. Selectează "Defect" în formularul de buyback pentru evaluare corectă.',
    },
    {
      q: "Cum primesc banii după ce vând un produs?",
      a: "Plata se face prin transfer bancar în 24h de la verificarea dispozitivului. Configurează contul bancar din Setări → Preferințe plată.",
    },
  ];

  const filtered = search
    ? faqs.filter(
        (f) => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()),
      )
    : faqs;

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <HelpCircle className="w-4 h-4" />
              Cum te putem ajuta?
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Centru de ajutor</h1>
            <p className="text-xl text-muted-foreground mb-8">
              Răspunsuri rapide, ghiduri detaliate și suport uman când ai nevoie.
            </p>
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Caută în articole..."
                className="pl-12 h-14 text-lg rounded-2xl"
              />
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Categorii populare</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {categories.map((c) => (
              <div
                key={c.title}
                className="p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <c.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">{c.title}</h3>
                <p className="text-sm text-muted-foreground mb-2">{c.desc}</p>
                <p className="text-xs text-primary">{c.count} articole</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-4xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Întrebări frecvente</h2>
          <Accordion type="single" collapsible className="space-y-3">
            {filtered.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border border-border rounded-2xl px-6 bg-card">
                <AccordionTrigger className="text-left font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                Nu am găsit rezultate. Încearcă alt termen sau contactează-ne direct.
              </p>
            )}
          </Accordion>
        </section>

        <section className="container mx-auto px-4 max-w-5xl">
          <div className="rounded-3xl gradient-primary p-8 md:p-12 text-primary-foreground">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Tot nu ai găsit răspunsul?</h2>
              <p className="opacity-90">Echipa noastră răspunde în mai puțin de 2 ore în timpul programului.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <Link
                to="/contact"
                className="p-6 rounded-2xl bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors text-center"
              >
                <MessageCircle className="w-8 h-8 mx-auto mb-3" />
                <h3 className="font-semibold mb-1">Chat live</h3>
                <p className="text-sm opacity-80">Răspuns instant</p>
              </Link>
              <a
                href="mailto:contact@techflip.md"
                className="p-6 rounded-2xl bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors text-center"
              >
                <Mail className="w-8 h-8 mx-auto mb-3" />
                <h3 className="font-semibold mb-1">Email</h3>
                <p className="text-sm opacity-80">contact@techflip.md</p>
              </a>
              <a
                href="tel:+37360123456"
                className="p-6 rounded-2xl bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors text-center"
              >
                <Phone className="w-8 h-8 mx-auto mb-3" />
                <h3 className="font-semibold mb-1">Telefon</h3>
                <p className="text-sm opacity-80">+373 60 123 456</p>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default HelpCenter;
