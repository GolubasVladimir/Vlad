import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Rocket, Lightbulb, Users, TrendingUp, Heart, Coffee, GraduationCap, Globe, Mail, Briefcase, Code, Megaphone, Headset, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Careers = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const benefits = [
    { icon: Rocket, title: 'Creștere rapidă', desc: 'Companie în expansiune cu oportunități reale de promovare.' },
    { icon: Lightbulb, title: 'Mediu inovator', desc: 'Lucrezi cu cele mai noi tehnologii și metodologii.' },
    { icon: Users, title: 'Echipă tânără', desc: 'Colegi pasionați, atmosferă deschisă, fără birocrație.' },
    { icon: GraduationCap, title: 'Învățare continuă', desc: 'Buget anual pentru cursuri, conferințe și certificări.' },
    { icon: Coffee, title: 'Work-life balance', desc: 'Program flexibil, posibilitate de remote și zile libere extra.' },
    { icon: Heart, title: 'Beneficii medicale', desc: 'Asigurare medicală privată pentru tine și familie.' },
    { icon: TrendingUp, title: 'Salarii competitive', desc: 'Pachete salariale peste media pieței + bonusuri trimestriale.' },
    { icon: Globe, title: 'Impact real', desc: 'Construiești ceva ce schimbă industria tech din Moldova.' },
  ];

  const positions = [
    { icon: Code, title: 'Senior Full-Stack Developer', dept: 'Engineering', type: 'Full-time · Hibrid', desc: 'React, TypeScript, Node.js, Postgres. Construiești noile features ale platformei.' },
    { icon: Megaphone, title: 'Marketing Manager', dept: 'Growth', type: 'Full-time · Chișinău', desc: 'Strategii de creștere, campanii digitale, coordonare conținut.' },
    { icon: Wrench, title: 'Tehnician Recondiționare', dept: 'Operațiuni', type: 'Full-time · Chișinău', desc: 'Diagnoză, reparații și verificare calitate pentru smartphone-uri și laptopuri.' },
    { icon: Headset, title: 'Customer Success Specialist', dept: 'Support', type: 'Full-time · Hibrid', desc: 'Asistență clienți prin chat, email și telefon. Română obligatorie, rusă plus.' },
  ];

  const culture = [
    'Decizii rapide, fără ședințe interminabile',
    'Feedback direct și onest, în ambele direcții',
    'Greșelile sunt oportunități de învățare',
    'Rezultatele contează mai mult decât orele lucrate',
    'Diversitatea face echipa mai puternică',
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Briefcase className="w-4 h-4" />
              Cariere TechFlip
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Construiește viitorul tech în Moldova</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Suntem o echipă mică, ambițioasă, care transformă o industrie întreagă. Dacă vrei impact real, locul tău e aici.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">De ce TechFlip?</h2>
            <p className="text-muted-foreground text-lg">8 motive pentru care colegii noștri rămân</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b) => (
              <div key={b.title} className="p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <b.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Poziții deschise</h2>
            <p className="text-muted-foreground text-lg">Caută rolul potrivit pentru tine</p>
          </div>
          <div className="max-w-4xl mx-auto space-y-4">
            {positions.map((p) => (
              <div key={p.title} className="p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-lg group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <p.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{p.title}</h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">{p.dept}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{p.type}</p>
                    <p className="text-muted-foreground">{p.desc}</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href="mailto:contact@techflip.md?subject=Aplicație: {p.title}">Aplică</a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20">
          <div className="max-w-4xl mx-auto rounded-3xl bg-card border border-border p-8 md:p-12">
            <h2 className="text-3xl font-bold mb-6">Cultura noastră</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {culture.map((c) => (
                <div key={c} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                  <p className="text-muted-foreground">{c}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto rounded-3xl gradient-primary p-12 text-center text-primary-foreground">
            <Mail className="w-12 h-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-3xl font-bold mb-4">Nu ai găsit rolul potrivit?</h2>
            <p className="text-lg opacity-90 mb-6">Trimite-ne CV-ul și o scrisoare scurtă. Suntem mereu deschiși la talente excepționale.</p>
            <Button size="lg" variant="secondary" asChild>
              <a href="mailto:contact@techflip.md?subject=Aplicație spontană">contact@techflip.md</a>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Careers;
