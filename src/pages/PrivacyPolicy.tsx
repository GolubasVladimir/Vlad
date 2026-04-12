import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const PrivacyPolicy = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Politica de Confidențialitate</h1>
        <div className="prose prose-lg max-w-3xl text-muted-foreground">
          <p className="mb-4"><strong>Ultima actualizare:</strong> Aprilie 2026</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">1. Informații Colectate</h2>
          <p className="mb-6">Colectăm următoarele tipuri de informații: nume, adresă de email, număr de telefon, adresa de livrare și informații despre dispozitivele vândute sau cumpărate.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">2. Utilizarea Informațiilor</h2>
          <p className="mb-6">Informațiile colectate sunt utilizate pentru procesarea comenzilor, comunicarea cu clienții, îmbunătățirea serviciilor și conformarea cu obligațiile legale.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">3. Protecția Datelor</h2>
          <p className="mb-6">Implementăm măsuri tehnice și organizatorice adecvate pentru protejarea datelor personale împotriva accesului neautorizat, pierderii sau distrugerii.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">4. Drepturile Tale</h2>
          <p className="mb-6">Ai dreptul de a accesa, rectifica sau șterge datele tale personale. Pentru orice solicitare, contactează-ne la contact@techflip.md.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-foreground">5. Cookie-uri</h2>
          <p className="mb-6">Utilizăm cookie-uri pentru a îmbunătăți experiența ta pe site. Pentru detalii, consultă Politica noastră de Cookie-uri.</p>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default PrivacyPolicy;
