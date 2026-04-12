import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Mail, Phone, MapPin } from 'lucide-react';

const Contact = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Contactează-ne</h1>
        <div className="max-w-3xl">
          <p className="text-muted-foreground text-lg mb-8">
            Suntem aici pentru tine. Contactează-ne prin oricare dintre metodele de mai jos.
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="p-6 rounded-2xl border border-border bg-card">
              <Mail className="w-8 h-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Email</h3>
              <a href="mailto:contact@techflip.md" className="text-muted-foreground hover:text-primary transition-colors">
                contact@techflip.md
              </a>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-card">
              <Phone className="w-8 h-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Telefon</h3>
              <a href="tel:+37360123456" className="text-muted-foreground hover:text-primary transition-colors">
                +373 60 123 456
              </a>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-card">
              <MapPin className="w-8 h-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Adresă</h3>
              <p className="text-muted-foreground">Chișinău, Moldova</p>
            </div>
          </div>

          <div className="mt-8 p-6 rounded-2xl border border-border bg-card">
            <h2 className="text-2xl font-semibold mb-4">Program de Lucru</h2>
            <div className="space-y-2 text-muted-foreground">
              <p>Luni - Vineri: 09:00 - 18:00</p>
              <p>Sâmbătă: 10:00 - 14:00</p>
              <p>Duminică: Închis</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Contact;
