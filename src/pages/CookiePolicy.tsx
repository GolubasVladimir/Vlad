import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Cookie, Settings, Shield, BarChart3, Target, Info, ToggleRight } from 'lucide-react';

const CookiePolicy = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const types = [
    {
      icon: Shield,
      title: 'Esențiale',
      required: true,
      desc: 'Necesare pentru funcționarea de bază a platformei.',
      examples: [
        { name: 'session_id', purpose: 'Menține sesiunea de login', duration: 'Sesiune' },
        { name: 'cart_items', purpose: 'Salvează coșul de cumpărături', duration: '30 zile' },
        { name: 'csrf_token', purpose: 'Protecție anti-fraudă', duration: 'Sesiune' },
      ],
    },
    {
      icon: BarChart3,
      title: 'Analitice',
      required: false,
      desc: 'Ne ajută să înțelegem cum este folosit site-ul, anonim.',
      examples: [
        { name: '_ga', purpose: 'Google Analytics — vizitatori unici', duration: '2 ani' },
        { name: '_gid', purpose: 'Identifică sesiuni distincte', duration: '24 ore' },
      ],
    },
    {
      icon: Settings,
      title: 'Funcționale',
      required: false,
      desc: 'Rețin preferințele tale (limbă, temă, regiune).',
      examples: [
        { name: 'lang_pref', purpose: 'Limba selectată', duration: '1 an' },
        { name: 'theme', purpose: 'Mod luminos/întunecat', duration: '1 an' },
      ],
    },
    {
      icon: Target,
      title: 'Marketing',
      required: false,
      desc: 'Permit afișarea de reclame relevante. Dezactivate by default.',
      examples: [
        { name: 'fb_pixel', purpose: 'Facebook Ads tracking', duration: '90 zile' },
      ],
    },
  ];

  const browsers = [
    { name: 'Chrome', steps: 'Setări → Confidențialitate și securitate → Cookie-uri' },
    { name: 'Firefox', steps: 'Setări → Confidențialitate și securitate → Cookie-uri și date site' },
    { name: 'Safari', steps: 'Preferințe → Confidențialitate → Gestionare date site web' },
    { name: 'Edge', steps: 'Setări → Cookie-uri și permisiuni site' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-12">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Cookie className="w-4 h-4" />
              Politica cookie
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Cookie-urile noastre</h1>
            <p className="text-lg text-muted-foreground mb-2">Transparență totală despre ce stocăm pe dispozitivul tău.</p>
            <p className="text-sm text-muted-foreground">Ultima actualizare: <span className="font-semibold">Aprilie 2026</span></p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-12 max-w-4xl">
          <div className="p-8 rounded-3xl border border-border bg-card">
            <Info className="w-8 h-8 text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-3">Ce sunt cookie-urile?</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Cookie-urile sunt fișiere text foarte mici (de obicei sub 4KB) pe care site-urile le stochează pe dispozitivul tău. Ele permit site-ului să-și amintească anumite informații despre tine — de la preferințe simple precum limba, până la menținerea sesiunii de login.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Cookie-urile NU pot accesa fișiere de pe calculatorul tău, NU conțin viruși și NU identifică personal utilizatorul (decât dacă alegi tu să fii identificat, prin login).
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Tipuri de cookie-uri pe care le folosim</h2>
          <div className="space-y-6">
            {types.map((t) => (
              <div key={t.title} className="p-8 rounded-3xl border border-border bg-card">
                <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <t.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{t.title}</h3>
                      <p className="text-sm text-muted-foreground">{t.desc}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${t.required ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-green-500/10 text-green-600 dark:text-green-400'}`}>
                    {t.required ? 'Obligatorii' : 'Opționale'}
                  </span>
                </div>
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="grid grid-cols-3 p-3 bg-muted/50 text-xs font-semibold">
                    <div>Nume</div>
                    <div>Scop</div>
                    <div>Durată</div>
                  </div>
                  {t.examples.map((e) => (
                    <div key={e.name} className="grid grid-cols-3 p-3 border-t border-border text-sm">
                      <code className="text-primary">{e.name}</code>
                      <div className="text-muted-foreground">{e.purpose}</div>
                      <div className="text-muted-foreground">{e.duration}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16 max-w-4xl">
          <div className="p-8 rounded-3xl border border-border bg-card">
            <ToggleRight className="w-10 h-10 text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-4">Cum gestionezi cookie-urile</h2>
            <p className="text-muted-foreground mb-6">
              Poți accepta, refuza sau șterge cookie-urile direct din browser. Reține că dezactivarea cookie-urilor esențiale poate afecta funcționarea site-ului (ex: nu vei putea menține sesiunea de login sau coșul de cumpărături).
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {browsers.map((b) => (
                <div key={b.name} className="p-4 rounded-xl border border-border">
                  <h4 className="font-semibold mb-1">{b.name}</h4>
                  <p className="text-xs text-muted-foreground">{b.steps}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-4xl">
          <div className="p-8 rounded-3xl gradient-primary text-primary-foreground text-center">
            <Cookie className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-3">Întrebări despre cookie-uri?</h2>
            <p className="opacity-90 mb-4">Suntem aici să-ți răspundem la orice nelămurire.</p>
            <a href="mailto:contact@techflip.md" className="inline-block px-6 py-3 rounded-xl bg-primary-foreground text-primary font-semibold hover:opacity-90 transition-opacity">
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

export default CookiePolicy;
