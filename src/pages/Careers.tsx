import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const Careers = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Cariere</h1>
        <div className="prose prose-lg max-w-3xl">
          <p className="text-muted-foreground text-lg mb-6">
            Alătură-te echipei TechFlip și contribuie la transformarea pieței de electronice second-hand din Moldova.
          </p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">De Ce Să Lucrezi Cu Noi?</h2>
          <ul className="space-y-3 text-muted-foreground">
            <li>🚀 Proiect în creștere rapidă</li>
            <li>💡 Mediu de lucru inovator</li>
            <li>🤝 Echipă tânără și prietenoasă</li>
            <li>📈 Oportunități de dezvoltare profesională</li>
          </ul>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Poziții Deschise</h2>
          <p className="text-muted-foreground mb-6">
            Momentan nu avem poziții deschise, dar suntem mereu în căutare de talente. Trimite-ne CV-ul tău la <a href="mailto:contact@techflip.md" className="text-primary hover:underline">contact@techflip.md</a>.
          </p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Careers;
