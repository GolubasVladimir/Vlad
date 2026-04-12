import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const CookiePolicy = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Politica Cookie</h1>
        <div className="prose prose-lg max-w-3xl text-muted-foreground">
          <p className="mb-4"><strong>Ultima actualizare:</strong> Aprilie 2026</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">1. Ce Sunt Cookie-urile?</h2>
          <p className="mb-6">Cookie-urile sunt fișiere text mici stocate pe dispozitivul tău atunci când vizitezi un site web. Ele ajută site-ul să funcționeze corect și să-ți ofere o experiență personalizată.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">2. Cookie-uri Utilizate</h2>
          <ul className="space-y-3 mb-6">
            <li><strong>Cookie-uri esențiale:</strong> Necesare pentru funcționarea platformei (autentificare, coș de cumpărături).</li>
            <li><strong>Cookie-uri analitice:</strong> Ne ajută să înțelegem cum este utilizat site-ul.</li>
            <li><strong>Cookie-uri funcționale:</strong> Rețin preferințele tale (limbă, regiune).</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">3. Gestionarea Cookie-urilor</h2>
          <p className="mb-6">Poți dezactiva cookie-urile din setările browserului tău. Rețineți că dezactivarea unor cookie-uri poate afecta funcționarea site-ului.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">4. Contact</h2>
          <p className="mb-6">Pentru întrebări despre cookie-uri, contactează-ne la contact@techflip.md.</p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default CookiePolicy;
