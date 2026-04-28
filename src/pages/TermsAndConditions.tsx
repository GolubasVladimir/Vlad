import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { ScrollText, CheckCircle2, ShoppingBag, CreditCard, RotateCcw, AlertTriangle, Scale, FileWarning, Gavel } from 'lucide-react';

const TermsAndConditions = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const sections = [
    {
      icon: CheckCircle2,
      title: '1. Acceptarea termenilor',
      text: 'Prin crearea unui cont sau utilizarea TechFlip, confirmi că ai cel puțin 18 ani și accepți integral acești termeni. Dacă nu ești de acord, te rugăm să nu utilizezi platforma. Termenii pot fi actualizați periodic — vei fi notificat pe email cu cel puțin 14 zile înainte.',
    },
    {
      icon: ShoppingBag,
      title: '2. Serviciile noastre',
      text: 'TechFlip oferă: (a) marketplace pentru cumpărarea dispozitivelor electronice recondiționate, (b) program de buyback pentru vânzarea dispozitivelor folosite, (c) servicii de evaluare instant. Ne rezervăm dreptul de a refuza dispozitive care nu îndeplinesc standardele noastre tehnice sau care provin din surse suspecte.',
    },
    {
      icon: CreditCard,
      title: '3. Prețuri, comenzi și plăți',
      text: 'Toate prețurile sunt afișate în MDL (Lei Moldovenești), TVA inclus. Plata se efectuează online prin card (procesare Stripe) sau ramburs în Chișinău. O comandă devine fermă după confirmarea pe email. Ne rezervăm dreptul de a anula comenzi în caz de erori evidente de preț, stoc epuizat sau suspiciune de fraudă, cu rambursarea integrală a sumelor încasate.',
    },
    {
      icon: RotateCcw,
      title: '4. Returnări și garanție',
      text: 'Politica de retur 30 de zile gratuit: poți returna orice produs în 30 de zile calendaristice de la primire, fără motiv, în starea originală. Banii sunt rambursați în 5-7 zile lucrătoare. Garanție 6 luni pentru toate produsele recondiționate, acoperind defecte de fabricație și componente. Excluse: daune cauzate de utilizator (lichide, șocuri, software modificat).',
    },
    {
      icon: ScrollText,
      title: '5. Programul de buyback',
      text: 'Oferta noastră este validă 7 zile de la generare. Dispozitivul trimis trebuie să corespundă descrierii furnizate. Dacă starea reală diferă, îți facem o ofertă revizuită pe care o poți accepta sau respinge (caz în care îți returnăm gratuit dispozitivul). Plata se efectuează în 24h de la verificare, prin transfer bancar.',
    },
    {
      icon: AlertTriangle,
      title: '6. Obligațiile utilizatorului',
      text: 'Te angajezi să: (a) furnizezi informații corecte și actualizate, (b) nu utilizezi platforma pentru activități ilegale, (c) nu vinzi dispozitive furate sau cu IMEI blocat, (d) menții confidențialitatea contului. Încălcarea acestor obligații poate duce la suspendarea sau ștergerea contului fără preaviz.',
    },
    {
      icon: FileWarning,
      title: '7. Limitarea responsabilității',
      text: 'TechFlip nu este responsabil pentru: (a) daune indirecte, pierderi de date sau profit, (b) întârzieri cauzate de curieri sau forță majoră, (c) modificări neautorizate aduse dispozitivelor de către utilizator după livrare. Responsabilitatea totală a TechFlip nu poate depăși valoarea comenzii în litigiu.',
    },
    {
      icon: Scale,
      title: '8. Proprietate intelectuală',
      text: 'Toate elementele platformei (design, logo, texte, fotografii, cod) sunt proprietatea TechFlip sau a partenerilor săi și sunt protejate de legea drepturilor de autor. Utilizarea, copierea sau distribuirea fără acord scris este interzisă.',
    },
    {
      icon: Gavel,
      title: '9. Litigii și legea aplicabilă',
      text: 'Acești termeni sunt guvernați de legea Republicii Moldova. Orice litigiu va fi soluționat amiabil prin negociere directă (15 zile). În caz de eșec, competența revine instanțelor de la sediul TechFlip din Chișinău. Consumatorii au dreptul de a apela la Agenția pentru Protecția Consumatorilor.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-12">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <ScrollText className="w-4 h-4" />
              Document legal
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Termeni și condiții</h1>
            <p className="text-lg text-muted-foreground mb-2">Reguli clare pentru o experiență transparentă pe TechFlip.</p>
            <p className="text-sm text-muted-foreground">Ultima actualizare: <span className="font-semibold">Aprilie 2026</span> · Versiunea 4.2</p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-12 max-w-4xl">
          <div className="grid sm:grid-cols-3 gap-3">
            <a href="#section-1" className="p-3 rounded-xl border border-border bg-card text-sm text-center hover:border-primary transition-colors">Acceptare</a>
            <a href="#section-3" className="p-3 rounded-xl border border-border bg-card text-sm text-center hover:border-primary transition-colors">Plăți</a>
            <a href="#section-4" className="p-3 rounded-xl border border-border bg-card text-sm text-center hover:border-primary transition-colors">Returnări</a>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16 max-w-4xl">
          <div className="space-y-6">
            {sections.map((s, i) => (
              <div key={s.title} id={`section-${i + 1}`} className="p-8 rounded-3xl border border-border bg-card">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <s.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-3">{s.title}</h2>
                    <p className="text-muted-foreground leading-relaxed">{s.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-4xl">
          <div className="p-8 rounded-3xl bg-card border border-border text-center">
            <h2 className="text-2xl font-bold mb-3">Ai întrebări despre acești termeni?</h2>
            <p className="text-muted-foreground mb-4">Echipa noastră legală răspunde la toate solicitările.</p>
            <a href="mailto:contact@techflip.md" className="inline-block px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
              contact@techflip.md
            </a>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default TermsAndConditions;
