import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const ShippingInfo = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Info Livrare</h1>
        <div className="prose prose-lg max-w-3xl">
          <h2 className="text-2xl font-semibold mt-8 mb-4">Livrare pentru Vânzători</h2>
          <p className="text-muted-foreground mb-6">
            Livrarea este complet gratuită pentru vânzători. După acceptarea ofertei, vei primi o etichetă de livrare pe email. Pur și simplu imprimă eticheta și predă coletul la cel mai apropiat punct de livrare.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Livrare pentru Cumpărători</h2>
          <p className="text-muted-foreground mb-6">
            Livrăm în toată Moldova. Termenul de livrare este de 1-3 zile lucrătoare.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Costuri de Livrare</h2>
          <ul className="space-y-3 text-muted-foreground">
            <li>📦 Chișinău: Livrare gratuită</li>
            <li>📦 Alte orașe: Conform tarifelor curierului</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">Ambalare</h2>
          <p className="text-muted-foreground mb-6">
            Toate produsele sunt ambalate cu grijă pentru a asigura siguranța pe durata transportului.
          </p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default ShippingInfo;
