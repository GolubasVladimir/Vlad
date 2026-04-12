import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const HelpCenter = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Centru de Ajutor</h1>
        <div className="prose prose-lg max-w-3xl">
          <p className="text-muted-foreground text-lg mb-8">
            Găsește răspunsuri la cele mai frecvente întrebări și probleme.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Cum vând un dispozitiv?</h2>
          <p className="text-muted-foreground mb-6">
            1. Selectează marca și modelul dispozitivului tău.<br />
            2. Descrie starea dispozitivului și încarcă fotografii.<br />
            3. Primești o ofertă instant.<br />
            4. Trimite dispozitivul cu livrare gratuită.<br />
            5. Primești plata după verificare.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Cum cumpăr un produs?</h2>
          <p className="text-muted-foreground mb-6">
            1. Navighează în magazinul nostru.<br />
            2. Alege produsul dorit și adaugă-l în coș.<br />
            3. Finalizează comanda și plata.<br />
            4. Primești produsul la adresa ta.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Contact</h2>
          <p className="text-muted-foreground mb-6">
            Nu ai găsit răspunsul? Contactează-ne la <a href="mailto:contact@techflip.md" className="text-primary hover:underline">contact@techflip.md</a> sau la <a href="tel:+37360123456" className="text-primary hover:underline">+373 60 123 456</a>.
          </p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default HelpCenter;
