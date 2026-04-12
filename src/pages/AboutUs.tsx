import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const AboutUs = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Despre Noi</h1>
        <div className="prose prose-lg max-w-3xl">
          <p className="text-muted-foreground text-lg mb-6">
            TechFlip este platforma ta de încredere pentru vânzarea și cumpărarea dispozitivelor electronice folosite din Moldova.
          </p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Misiunea Noastră</h2>
          <p className="text-muted-foreground mb-6">
            Ne-am propus să facem procesul de vânzare și cumpărare a electronicelor second-hand cât mai simplu, sigur și transparent. Credem într-o economie circulară unde fiecare dispozitiv își găsește un nou proprietar.
          </p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">De Ce TechFlip?</h2>
          <ul className="space-y-3 text-muted-foreground">
            <li>✓ Evaluare corectă și transparentă a dispozitivelor</li>
            <li>✓ Plată rapidă și sigură</li>
            <li>✓ Livrare gratuită pentru vânzători</li>
            <li>✓ Suport dedicat în limba română</li>
            <li>✓ Garanție pentru produsele cumpărate</li>
          </ul>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Echipa Noastră</h2>
          <p className="text-muted-foreground mb-6">
            Suntem o echipă pasionată de tehnologie din Chișinău, dedicată să oferim cea mai bună experiență clienților noștri.
          </p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default AboutUs;
