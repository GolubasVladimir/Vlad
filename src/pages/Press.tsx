import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import AuthModal from "@/components/AuthModal";
import { Newspaper, Mail, Calendar, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

type NewsItem = {
  date: string;
  title: string;
  excerpt: string;
  content: string;
};

const Press = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const facts = [
    { value: "2023", label: "Anul fondării" },
    { value: "10K+", label: "Dispozitive vândute" },
    { value: "8.5K+", label: "Clienți activi" },
    { value: "#1", label: "Marketplace tech recondiționat MD" },
  ];

  const news: NewsItem[] = [
    {
      date: "Martie 2026",
      title: "TechFlip atinge pragul de 10.000 dispozitive recondiționate",
      excerpt: "Platforma moldovenească celebrează un nou prag în misiunea de a face tehnologia premium accesibilă.",
      content:
        "TechFlip a anunțat oficial atingerea pragului de 10.000 de dispozitive recondiționate vândute de la lansarea platformei în 2023. Această realizare confirmă cererea în creștere pentru tehnologie premium accesibilă în Republica Moldova.\n\nFiecare dispozitiv trece printr-un proces riguros de verificare în 40+ puncte, este testat de tehnicieni certificați și beneficiază de garanție de 6 luni. Pe lângă impactul comercial, inițiativa contribuie la reducerea deșeurilor electronice prin extinderea ciclului de viață al dispozitivelor.\n\n„Acest prag nu este despre cifre, ci despre 10.000 de oameni care au ales o alternativă mai inteligentă și mai sustenabilă”, au declarat reprezentanții companiei.",
    },
    {
      date: "Ianuarie 2026",
      title: "Parteneriat strategic cu rețele de service autorizate",
      excerpt: "TechFlip extinde standardele de calitate prin colaborări cu cei mai buni tehnicieni din regiune.",
      content:
        "TechFlip a semnat parteneriate cu mai multe rețele de service autorizate din Chișinău și principalele orașe din țară. Colaborarea aduce un standard nou de calitate în procesul de recondiționare, cu acces la piese originale și diagnoză profesională.\n\nClienții beneficiază acum de service rapid în garanție, intervenții în maximum 48 de ore și rapoarte detaliate de stare pentru fiecare dispozitiv listat pe platformă.\n\nParteneriatul vine ca răspuns la creșterea constantă a comunității TechFlip și la nevoia de a oferi o experiență post-vânzare la nivel premium.",
    },
    {
      date: "Noiembrie 2025",
      title: "Lansarea programului de buyback instant",
      excerpt: "Utilizatorii primesc oferte în mai puțin de 60 de secunde și plata în 24 de ore.",
      content:
        "TechFlip a lansat programul de buyback instant — o soluție prin care orice utilizator poate primi o ofertă pentru dispozitivul său în mai puțin de 60 de secunde, direct din aplicație.\n\nProcesul este complet digital: selectezi modelul, starea și capacitatea, încarci câteva poze și primești instant prețul garantat. După acceptare, plata se face în maximum 24 de ore prin transfer bancar sau PayPal.\n\nProgramul acoperă modele recente de la Apple, Samsung, Google, Xiaomi și Huawei și este disponibil pe întreg teritoriul Republicii Moldova, cu pickup gratuit la domiciliu.",
    },
  ];

  const quotes = [
    { text: '"Cea mai serioasă platformă de electronice recondiționate din Moldova."', source: "TechReview MD" },
    { text: '"Au reușit să transforme cumpărarea second-hand într-o experiență premium."', source: "Digital.md" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Newspaper className="w-4 h-4" />
              Centru de presă
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">TechFlip în media</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Resurse, comunicate și informații pentru jurnaliști, bloggeri și parteneri media.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {facts.map((f) => (
              <div key={f.label} className="p-6 rounded-2xl border border-border bg-card text-center">
                <div className="text-3xl font-bold text-primary mb-2">{f.value}</div>
                <div className="text-sm text-muted-foreground">{f.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Ultimele noutăți</h2>
          <div className="space-y-4">
            {news.map((n) => (
              <button
                key={n.title}
                type="button"
                onClick={() => setSelectedNews(n)}
                className="w-full text-left p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4" />
                  {n.date}
                </div>
                <h3 className="text-xl font-semibold mb-2">{n.title}</h3>
                <p className="text-muted-foreground">{n.excerpt}</p>
                <span className="inline-block mt-3 text-sm font-medium text-primary">Citește mai mult →</span>
              </button>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Ce spune presa</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {quotes.map((q) => (
              <div key={q.source} className="p-8 rounded-2xl border border-border bg-card">
                <Quote className="w-8 h-8 text-primary mb-4" />
                <p className="text-lg mb-4 italic">{q.text}</p>
                <p className="text-sm text-muted-foreground font-medium">— {q.source}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <div className="grid md:grid-cols-1 gap-6 max-w-2xl mx-auto">
            <div className="p-8 rounded-2xl border border-border bg-card">
              <Mail className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Contact presă</h3>
              <p className="text-muted-foreground mb-4">Pentru interviuri, declarații sau colaborări media.</p>
              <Button variant="outline" asChild>
                <a href="mailto:contact@techflip.md">contact@techflip.md</a>
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-4xl">
          <div className="rounded-3xl bg-card border border-border p-8 md:p-12">
            <h2 className="text-2xl font-bold mb-4">Despre TechFlip</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              TechFlip este platforma #1 din Republica Moldova pentru cumpărarea și vânzarea dispozitivelor electronice
              recondiționate. Fondată în 2023 la Chișinău, compania a transformat experiența de second-hand într-un
              proces premium, transparent și sigur.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Platforma combină tehnologie proprietară de evaluare instant cu o rețea de tehnicieni certificați, oferind
              clienților produse verificate în 40+ puncte, garanție 6 luni și politică de retur 30 de zile gratuit.
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      <Dialog open={!!selectedNews} onOpenChange={(open) => !open && setSelectedNews(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedNews && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4" />
                  {selectedNews.date}
                </div>
                <DialogTitle className="text-2xl leading-tight text-left">
                  {selectedNews.title}
                </DialogTitle>
                <DialogDescription className="text-left text-base text-muted-foreground pt-2">
                  {selectedNews.excerpt}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                {selectedNews.content.split("\n\n").map((paragraph, idx) => (
                  <p key={idx} className="text-foreground/90 leading-relaxed whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Press;
