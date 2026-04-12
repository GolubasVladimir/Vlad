import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal';

const Blog = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <h1 className="text-4xl font-bold mb-8">Blog</h1>
        <div className="prose prose-lg max-w-3xl">
          <p className="text-muted-foreground text-lg mb-6">
            Sfaturi, noutăți și ghiduri utile despre lumea electronicelor.
          </p>
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              🚧 Articolele vor fi disponibile în curând. Rămâi pe fază!
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Blog;
