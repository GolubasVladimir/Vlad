import { Smartphone, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const links = {
    company: [
      { label: 'Despre Noi', href: '/about' },
      { label: 'Cariere', href: '/careers' },
      { label: 'Presă', href: '/press' },
      { label: 'Blog', href: '/blog' },
    ],
    support: [
      { label: 'Centru de Ajutor', href: '/help' },
      { label: 'Contactează-ne', href: '/contact' },
      { label: 'Info Livrare', href: '/shipping' },
      { label: 'Urmărește Comanda', href: '/track-order' },
    ],
    legal: [
      { label: 'Politica de Confidențialitate', href: '/privacy' },
      { label: 'Termeni și Condiții', href: '/terms' },
      { label: 'Politica Cookie', href: '/cookies' },
    ],
  };

  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                Tech<span className="text-primary">Flip</span>
              </span>
            </a>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Cel mai simplu mod de a vinde electronicele folosite. Primești oferte instant,
              livrare gratuită și plată rapidă.
            </p>
            <div className="space-y-3">
              <a
                href="mailto:contact@techflip.md"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="w-5 h-5" />
                contact@techflip.md
              </a>
              <a
                href="tel:+37360123456"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="w-5 h-5" />
                +373 60 123 456
              </a>
              <p className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="w-5 h-5" />
                Chișinău, Moldova
              </p>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-semibold mb-4">Companie</h4>
            <ul className="space-y-3">
              {links.company.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="font-semibold mb-4">Suport</h4>
            <ul className="space-y-3">
              {links.support.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-muted-foreground/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">
              © 2024 TechFlip. Toate drepturile rezervate.
            </p>
            <div className="flex items-center gap-6">
              {['🔒 Securizat', '✓ Verificat', '⚡ Rapid'].map((badge, index) => (
                <span
                  key={index}
                  className="text-sm text-muted-foreground flex items-center gap-1"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
