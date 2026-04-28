import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import AuthModal from "@/components/AuthModal";
import { Shield, Lock, Eye, FileText, UserCheck, Database, Mail, AlertTriangle } from "lucide-react";

const PrivacyPolicy = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const sections = [
    {
      icon: Database,
      title: "1. Informații pe care le colectăm",
      content: [
        { sub: "Date de identificare", text: "Nume, prenume, ." },
        { sub: "Date de contact", text: "Adresă email, număr telefon, adresă livrare și facturare." },
        {
          sub: "Date despre dispozitive",
          text: "Modele, serii IMEI, fotografii și descrieri pentru produsele vândute sau cumpărate.",
        },
        { sub: "Date tehnice", text: "Adresă IP, tip browser, sistem operare, cookie-uri și interacțiuni cu site-ul." },
        {
          sub: "Date financiare",
          text: "IBAN pentru încasări (vânzători). Datele cardului NU sunt stocate de noi — sunt procesate exclusiv de Stripe.",
        },
      ],
    },
    {
      icon: Eye,
      title: "2. Cum folosim datele tale",
      content: [
        { sub: "Comunicare", text: "Confirmări de comandă, actualizări status, suport clienți." },
        {
          sub: "Marketing",
          text: "Newslettere și oferte personalizate — doar cu consimțământul tău explicit, oricând revocabil.",
        },
        { sub: "Îmbunătățire serviciu", text: "Analize agregate, anonimizate, pentru a optimiza experiența." },
      ],
    },
    {
      icon: Shield,
      title: "3. Cum protejăm datele",
      content: [
        { sub: "Criptare", text: "Toate datele sunt transmise prin HTTPS (TLS 1.3) și stocate criptat." },
        {
          sub: "Acces restricționat",
          text: "Doar personalul autorizat are acces la date personale, pe baza principiului need-to-know.",
        },
        { sub: "Audit regular", text: "Sisteme monitorizate 24/7, audituri de securitate trimestriale." },
        { sub: "Backup securizat", text: "Copii de siguranță zilnice, criptate, în locații geografice multiple." },
      ],
    },
    {
      icon: UserCheck,
      title: "4. Drepturile tale (GDPR)",
      content: [
        { sub: "Acces", text: "Poți cere o copie a tuturor datelor pe care le avem despre tine." },
        { sub: "Rectificare", text: "Poți corecta orice informație inexactă." },
        {
          sub: "Ștergere",
          text: "Poți cere ștergerea contului și datelor (excepție: facturi, păstrate 10 ani legal).",
        },
        { sub: "Portabilitate", text: "Poți primi datele într-un format structurat, transferabil." },
        { sub: "Opoziție", text: "Poți te opune procesării pentru marketing oricând." },
        {
          sub: "Plângere",
          text: "Poți depune plângere la Centrul Național pentru Protecția Datelor cu Caracter Personal.",
        },
      ],
    },
    {
      icon: FileText,
      title: "5. Partajarea cu terți",
      content: [
        { sub: "Niciodată vândute", text: "Nu vindem și nu închiriem datele tale către terți pentru marketing." },
        {
          sub: "Procesatori autorizați",
          text: "Stripe (plăți), curieri (livrare), email providers — toți cu acorduri DPA conform GDPR.",
        },
        { sub: "Autorități", text: "Doar la solicitare legală, justificată, conform legislației." },
      ],
    },
    {
      icon: Lock,
      title: "6. Cookie-uri și tracking",
      content: [
        { sub: "Esențiale", text: "Sesiune login, coș de cumpărături — necesare, nu pot fi dezactivate." },
        { sub: "Analitice", text: "Statistici anonime de utilizare — opționale." },
        { sub: "Marketing", text: "Pentru reclame personalizate — opționale, dezactivate by default." },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-12">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              Confidențialitatea ta contează
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Politica de confidențialitate</h1>
            <p className="text-lg text-muted-foreground mb-2">
              Datele tale sunt în siguranță. Iată exact ce facem cu ele.
            </p>
            <p className="text-sm text-muted-foreground">
              Ultima actualizare: <span className="font-semibold">Aprilie 2026</span> · Versiunea 3.1
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-12 max-w-4xl">
          <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 flex gap-4">
            <AlertTriangle className="w-6 h-6 text-primary shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold mb-1">Pe scurt</h3>
              <p className="text-sm text-muted-foreground">
                Colectăm doar ce e necesar pentru a-ți oferi serviciul. Nu vindem date. Poți cere ștergerea oricând.
                Suntem conformi cu GDPR și legislația moldovenească.
              </p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-16 max-w-4xl">
          <div className="space-y-6">
            {sections.map((s) => (
              <div key={s.title} className="p-8 rounded-3xl border border-border bg-card">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <s.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold">{s.title}</h2>
                </div>
                <div className="space-y-4">
                  {s.content.map((c) => (
                    <div key={c.sub} className="pl-4 border-l-2 border-primary/30">
                      <h4 className="font-semibold mb-1">{c.sub}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-4xl">
          <div className="p-8 rounded-3xl gradient-primary text-primary-foreground text-center">
            <Mail className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-3">Întrebări despre datele tale?</h2>
            <p className="opacity-90 mb-4">Responsabilul nostru cu protecția datelor răspunde în max 30 de zile.</p>
            <a
              href="mailto:contact@techflip.md"
              className="inline-block px-6 py-3 rounded-xl bg-primary-foreground text-primary font-semibold hover:opacity-90 transition-opacity"
            >
              contact@techflip.md
            </a>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default PrivacyPolicy;
