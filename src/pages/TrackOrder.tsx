import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const TrackOrder = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="flex-1 container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Urmărește Comanda</h1>
        <div className="max-w-lg">
          <p className="text-muted-foreground text-lg mb-8">
            Pentru a urmări statusul comenzii tale, autentifică-te în contul tău și accesează panoul de control.
          </p>
          {user ? (
            <Button variant="hero" onClick={() => navigate('/dashboard')}>
              Mergi la Panoul de Control
            </Button>
          ) : (
            <Button variant="hero" onClick={() => setIsAuthModalOpen(true)}>
              Autentifică-te pentru a urmări comanda
            </Button>
          )}
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default TrackOrder;
