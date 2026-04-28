import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import AuthModal from "@/components/AuthModal";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Facebook,
  Instagram,
  Twitter,
} from "lucide-react";

const Contact = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const channels = [
    {
      icon: Mail,
      title: "Email",
      value: "contact@techflip.md",
      desc: "Răspuns în max 2h",
      href: "mailto:contact@techflip.md",
      color: "from-blue-500/20 to-blue-500/5",
    },
    {
      icon: Phone,
      title: "Telefon",
      value: "+373 60 123 456",
      desc: "Luni-Vineri 9-18",
      href: "tel:+37360123456",
      color: "from-green-500/20 to-green-500/5",
    },
    {
      icon: MessageCircle,
      title: "Chat live",
      value: "Vorbește acum",
      desc: "Online de obicei",
      href: "#",
      color: "from-purple-500/20 to-purple-500/5",
    },
    {
      icon: MapPin,
      title: "Birou",
      value: "Chișinău, Moldova",
      desc: "Doar cu programare",
      href: "https://maps.app.goo.gl/e2iuYXukUAWJTkZh9",
      color: "from-orange-500/20 to-orange-500/5",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <MessageCircle className="w-4 h-4" />
              Suntem aici pentru tine
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Hai să vorbim</h1>
            <p className="text-xl text-muted-foreground">
              Întrebări, sugestii sau parteneriate — răspundem la toate. Alege canalul preferat.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {channels.map((c) => (
              <a
                key={c.title}
                href={c.href}
                className={`p-6 rounded-2xl border border-border bg-gradient-to-br ${c.color} hover:scale-105 transition-transform`}
              >
                <c.icon className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-semibold mb-1">{c.title}</h3>
                <p className="text-sm font-medium mb-1">{c.value}</p>
                <p className="text-xs text-muted-foreground">{c.desc}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16">
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="p-8 rounded-3xl border border-border bg-card">
              <Clock className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-4">Program de lucru</h3>
              <div className="space-y-2 text-muted-foreground">
                <div className="flex justify-between">
                  <span>Luni - Vineri</span>
                  <span className="font-medium text-foreground">09:00 - 18:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Sâmbătă</span>
                  <span className="font-medium text-foreground">10:00 - 14:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Duminică</span>
                  <span className="font-medium text-foreground">Închis</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border text-sm text-muted-foreground">
                Chat live și email sunt disponibile 24/7 — răspundem în prima zi lucrătoare.
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-8 rounded-3xl border border-border bg-card">
                <h3 className="text-xl font-bold mb-4">Urmărește-ne</h3>
                <div className="flex gap-3">
                  <a
                    href="https://www.facebook.com/groups/2134642894120189"
                    className="w-12 h-12 rounded-xl bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-5 h-5 text-primary" />
                  </a>
                  <a
                    href="https://www.instagram.com/golubas_vlad/"
                    className="w-12 h-12 rounded-xl bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors"
                  >
                    <Instagram className="w-5 h-5 text-primary" />
                  </a>
                  <a
                    href="https://x.com/home?lang=ro"
                    className="w-12 h-12 rounded-xl bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors"
                  >
                    <Twitter className="w-5 h-5 text-primary" />
                  </a>
                </div>
              </div>

              <div className="p-8 rounded-3xl gradient-primary text-primary-foreground">
                <h3 className="text-xl font-bold mb-2">Răspuns rapid garantat</h3>
                <p className="opacity-90 text-sm">
                  Media noastră de răspuns este sub 2 ore în timpul programului. Pentru urgențe, sună-ne direct.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Contact;
