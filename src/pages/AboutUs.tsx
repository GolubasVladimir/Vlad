import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Smartphone, Shield, Recycle, Users, Target, Award, Heart, Zap, TrendingUp, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const AboutUs = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const navigate = useNavigate();

  const stats = [
    { value: '10K+', label: 'Dispozitive verificate', icon: Smartphone },
    { value: '8.5K+', label: 'Clienți mulțumiți', icon: Users },
    { value: '99%', label: 'Rată satisfacție', icon: Heart },
    { value: '24h', label: 'Timp procesare', icon: Zap },
  ];

  const values = [
    {
      icon: Shield,
      title: 'Transparență totală',
      description: 'Fiecare dispozitiv este verificat în 40+ puncte și prezentat onest, cu fotografii reale și raport tehnic complet.',
    },
    {
      icon: Recycle,
      title: 'Economie circulară',
      description: 'Dăm o a doua viață electronicelor, reducând deșeurile și amprenta de carbon. Un telefon recondiționat = 80kg CO₂ economisiți.',
    },
    {
      icon: Target,
      title: 'Prețuri corecte',
      description: 'Algoritmul nostru analizează piața în timp real pentru a oferi cea mai bună evaluare, fără negocieri ascunse.',
    },
    {
      icon: Award,
      title: 'Calitate garantată',
      description: 'Toate produsele vin cu garanție de 6 luni și politică de retur 30 de zile gratuit, fără întrebări.',
    },
  ];

  const milestones = [
    { year: '2023', title: 'Lansare TechFlip', desc: 'Primii pași în Chișinău cu o echipă de 3 oameni.' },
    { year: '2024', title: '1000 de clienți', desc: 'Am atins prima bornă majoră și am extins catalogul.' },
    { year: '2025', title: 'Expansiune națională', desc: 'Livrare în toată Moldova și parteneriate cu top branduri.' },
    { year: '2026', title: 'Lider regional', desc: 'Cea mai mare platformă de electronice recondiționate din Moldova.' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        {/* Hero */}
        <section className="container mx-auto px-4 mb-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Globe className="w-4 h-4" />
              Made in Moldova · Din 2023
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
              Schimbăm modul în care<br />moldovenii cumpără tech
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              TechFlip este platforma #1 din Moldova pentru cumpărarea și vânzarea dispozitivelor electronice recondiționate, verificate profesional și acoperite de garanție.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="container mx-auto px-4 mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="p-6 rounded-2xl border border-border bg-card hover:shadow-lg transition-shadow">
                <s.icon className="w-8 h-8 text-primary mb-3" />
                <div className="text-3xl font-bold mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Mission */}
        <section className="container mx-auto px-4 mb-20">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Misiunea noastră</h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-4">
                Credem că tehnologia premium nu trebuie să fie un lux inaccesibil. De aceea recondiționăm profesional dispozitive folosite și le oferim la prețuri cu până la 50% mai mici decât cele noi.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Pentru cei care vând: oferim cele mai bune prețuri din piață, evaluare instant și plată în 24h. Pentru cumpărători: produse verificate, garanție reală și suport în română.
              </p>
            </div>
            <div className="relative aspect-square rounded-3xl bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-8 flex items-center justify-center">
              <div className="grid grid-cols-2 gap-4 w-full">
                {values.slice(0, 4).map((v) => (
                  <div key={v.title} className="aspect-square rounded-2xl bg-card border border-border flex items-center justify-center">
                    <v.icon className="w-10 h-10 text-primary" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="container mx-auto px-4 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ce ne diferențiază</h2>
            <p className="text-muted-foreground text-lg">Patru principii care ghidează tot ce facem</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {values.map((v) => (
              <div key={v.title} className="p-8 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <v.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{v.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section className="container mx-auto px-4 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Drumul nostru</h2>
            <p className="text-muted-foreground text-lg">De la idee la lider de piață</p>
          </div>
          <div className="max-w-3xl mx-auto space-y-6">
            {milestones.map((m, i) => (
              <div key={m.year} className="flex gap-6 items-start">
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                    {m.year}
                  </div>
                  {i < milestones.length - 1 && <div className="w-px h-16 bg-border mt-2" />}
                </div>
                <div className="pt-3">
                  <h3 className="text-xl font-semibold mb-1">{m.title}</h3>
                  <p className="text-muted-foreground">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto rounded-3xl gradient-primary p-12 text-center text-primary-foreground">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Hai să facem tech accesibil împreună</h2>
            <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
              Indiferent dacă vrei să vinzi dispozitivul tău vechi sau să cumperi unul recondiționat, TechFlip e locul tău.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" variant="secondary" onClick={() => navigate('/products')}>Vezi produsele</Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" onClick={() => navigate('/#sell')}>Vinde dispozitivul</Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default AboutUs;
