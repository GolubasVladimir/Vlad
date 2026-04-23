import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Smartphone, User, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '@/hooks/useAdmin';
import CartDrawer from '@/components/CartDrawer';

interface HeaderProps {
  onAuthClick?: () => void;
}

const Header = ({ onAuthClick }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { isAdmin } = useAdmin();
  const navigate = useNavigate();
  const dashboardPath = isAdmin ? '/admin' : '/dashboard';
  const dashboardLabel = isAdmin ? 'Panou Admin' : 'Panou de Control';
  const DashIcon = isAdmin ? ShieldCheck : User;

  const navLinks = [
    { href: '#how-it-works', label: 'Cum Funcționează' },
    { href: '#sell', label: 'Vinde Dispozitiv' },
    { href: '/products', label: 'Magazin', isRoute: true },
    { href: '#faq', label: 'Întrebări Frecvente' },
  ];

  const handleAnchorClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    const hash = href;
    const currentPath = window.location.pathname;
    if (currentPath !== '/') {
      navigate('/' + hash);
    } else {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-soft group-hover:shadow-glow transition-shadow duration-300">
              <Smartphone className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">
              Tech<span className="text-gradient">Flip</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              link.isRoute ? (
                <button
                  key={link.href}
                  onClick={() => navigate(link.href)}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </button>
              ) : (
              <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </a>
              )
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <CartDrawer onAuthRequired={onAuthClick} />
            {user ? (
              <Button variant="hero" size="sm" onClick={() => navigate(dashboardPath)}>
                <DashIcon className="w-4 h-4 mr-2" />
                {dashboardLabel}
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={onAuthClick}>
                  Autentificare
                </Button>
                <Button variant="hero" size="sm" onClick={onAuthClick}>
                  Obține Ofertă
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/50 bg-background"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                link.isRoute ? (
                  <button
                    key={link.href}
                    onClick={() => {
                      navigate(link.href);
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors py-2 text-left"
                  >
                    {link.label}
                  </button>
                ) : (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors py-2"
                    onClick={(e) => {
                      handleAnchorClick(e, link.href);
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    {link.label}
                  </a>
                )
              ))}
              <div className="flex flex-col gap-2 pt-2 border-t border-border/50">
                <div className="flex justify-center py-2">
                  <CartDrawer onAuthRequired={onAuthClick} />
                </div>
                {user ? (
                  <Button variant="hero" className="w-full justify-center" onClick={() => navigate(dashboardPath)}>
                    <DashIcon className="w-4 h-4 mr-2" />
                    {dashboardLabel}
                  </Button>
                ) : (
                  <>
                    <Button variant="ghost" className="w-full justify-center" onClick={onAuthClick}>
                      Autentificare
                    </Button>
                    <Button variant="hero" className="w-full justify-center" onClick={onAuthClick}>
                      Obține Ofertă
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
