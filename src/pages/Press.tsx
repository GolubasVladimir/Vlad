import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const Press = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Presă</h1>
        <div className="prose prose-lg max-w-3xl">
          <p className="text-muted-foreground text-lg mb-6">
            Resurse media și informații despre TechFlip pentru jurnaliști și parteneri media.
          </p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Contact Presă</h2>
          <p className="text-muted-foreground mb-6">
            Pentru solicitări media, vă rugăm să ne contactați la <a href="mailto:contact@techflip.md" className="text-primary hover:underline">contact@techflip.md</a>.
          </p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Despre TechFlip</h2>
          <p className="text-muted-foreground mb-6">
            TechFlip este o platformă moldovenească dedicată comerțului cu electronice second-hand. Oferim un mod simplu și sigur de a vinde și cumpăra dispozitive electronice verificate.
          </p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Press;
