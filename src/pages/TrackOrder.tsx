import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Package, Truck, CheckCircle2, Search, MapPin, Clock, Phone } from 'lucide-react';

const TrackOrder = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [trackingId, setTrackingId] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const stages = [
    { icon: Package, title: 'Comandă plasată', desc: 'Comanda ta este în procesare' },
    { icon: CheckCircle2, title: 'Verificare & ambalare', desc: 'Pregătim coletul cu grijă' },
    { icon: Truck, title: 'În tranzit', desc: 'Coletul este la curier' },
    { icon: MapPin, title: 'Livrat', desc: 'Coletul a ajuns la tine' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="flex-1 pt-24 pb-16">
        <section className="container mx-auto px-4 mb-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Truck className="w-4 h-4" />
              Urmărire colet
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Unde e coletul meu?</h1>
            <p className="text-xl text-muted-foreground">Introdu codul de tracking sau accesează panoul tău pentru detalii complete.</p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16">
          <div className="max-w-2xl mx-auto p-8 rounded-3xl border border-border bg-card">
            <Label htmlFor="tracking" className="text-base font-semibold mb-3 block">Cod de tracking</Label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input id="tracking" value={trackingId} onChange={(e) => setTrackingId(e.target.value)} placeholder="ex: TF-2026-XXXXX" className="pl-12 h-12" />
              </div>
              <Button variant="hero" size="lg" onClick={() => user ? navigate('/dashboard') : setIsAuthModalOpen(true)}>Caută</Button>
            </div>
            <p className="text-sm text-muted-foreground mt-3">Codul de tracking îl găsești în emailul de confirmare a comenzii.</p>
            <div className="mt-6 pt-6 border-t border-border text-center">
              <p className="text-sm text-muted-foreground mb-3">Sau accesează panoul cu toate comenzile tale</p>
              {user ? (
                <Button variant="outline" onClick={() => navigate('/dashboard')}>Mergi la panoul de control</Button>
              ) : (
                <Button variant="outline" onClick={() => setIsAuthModalOpen(true)}>Autentifică-te</Button>
              )}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Etapele unei comenzi</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stages.map((s, i) => (
              <div key={s.title} className="relative">
                <div className="p-6 rounded-2xl border border-border bg-card text-center h-full">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 relative">
                    <s.icon className="w-7 h-7 text-primary" />
                    <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">{i + 1}</span>
                  </div>
                  <h3 className="font-semibold mb-1">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16 max-w-5xl">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-6 rounded-2xl border border-border bg-card">
              <Clock className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">Termen de livrare</h3>
              <p className="text-sm text-muted-foreground">24h în Chișinău, 1-3 zile în restul Moldovei.</p>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-card">
              <Phone className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">Notificări active</h3>
              <p className="text-sm text-muted-foreground">Primești SMS și email la fiecare schimbare de status.</p>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-card">
              <MapPin className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">Livrare la adresă</h3>
              <p className="text-sm text-muted-foreground">Curierul te sună înainte cu 30 de minute.</p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-3xl">
          <div className="rounded-3xl gradient-primary p-8 text-center text-primary-foreground">
            <h2 className="text-2xl font-bold mb-2">Probleme cu coletul?</h2>
            <p className="opacity-90 mb-6">Echipa noastră rezolvă orice situație în max 24h.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button variant="secondary" asChild><a href="tel:+37360123456">+373 60 123 456</a></Button>
              <Button variant="outline" className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
                <a href="mailto:contact@techflip.md">contact@techflip.md</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default TrackOrder;
