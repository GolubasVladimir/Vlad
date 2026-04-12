import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const TermsAndConditions = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Termeni și Condiții</h1>
        <div className="prose prose-lg max-w-3xl text-muted-foreground">
          <p className="mb-4"><strong>Ultima actualizare:</strong> Aprilie 2026</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">1. Acceptarea Termenilor</h2>
          <p className="mb-6">Prin utilizarea platformei TechFlip, acceptați acești termeni și condiții în totalitate.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">2. Serviciile Noastre</h2>
          <p className="mb-6">TechFlip oferă o platformă pentru vânzarea și cumpărarea dispozitivelor electronice second-hand. Ne rezervăm dreptul de a refuza orice dispozitiv care nu îndeplinește standardele noastre.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">3. Contul Utilizatorului</h2>
          <p className="mb-6">Ești responsabil pentru menținerea confidențialității contului și parolei tale. Orice activitate realizată din contul tău este responsabilitatea ta.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">4. Prețuri și Plăți</h2>
          <p className="mb-6">Toate prețurile sunt afișate în MDL (Lei Moldovenești). Plata se efectuează prin metodele disponibile pe platformă.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">5. Returnări</h2>
          <p className="mb-6">Produsele cumpărate pot fi returnate în termen de 14 zile de la primire, conform legislației în vigoare.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">6. Limitarea Responsabilității</h2>
          <p className="mb-6">TechFlip nu este responsabil pentru daune indirecte rezultate din utilizarea platformei.</p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default TermsAndConditions;
