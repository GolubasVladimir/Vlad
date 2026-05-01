import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AuthModal from "@/components/AuthModal";
import { Newspaper, Mail, Calendar, Quote, Plus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

type NewsItem = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  published_at: string;
};

const formatRoDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("ro-RO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
};

const todayISO = () => new Date().toISOString().slice(0, 10);

const Press = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    published_at: todayISO(),
  });

  const { isAdmin } = useAdmin();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: news = [], isLoading } = useQuery({
    queryKey: ["press_news"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("press_news")
        .select("id, title, excerpt, content, published_at")
        .order("published_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as NewsItem[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
        throw new Error("Completează titlul, rezumatul și conținutul.");
      }
      const { error } = await supabase.from("press_news").insert({
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        published_at: new Date(form.published_at).toISOString(),
        created_by: user?.id ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Noutatea a fost publicată.");
      queryClient.invalidateQueries({ queryKey: ["press_news"] });
      setCreateOpen(false);
      setForm({ title: "", excerpt: "", content: "", published_at: todayISO() });
    },
    onError: (err: Error) => toast.error(err.message ?? "Eroare la salvare"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("press_news").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Noutate ștearsă.");
      queryClient.invalidateQueries({ queryKey: ["press_news"] });
      setSelectedNews(null);
    },
    onError: (err: Error) => toast.error(err.message ?? "Eroare la ștergere"),
  });

  const facts = [
    { value: "2023", label: "Anul fondării" },
    { value: "10K+", label: "Dispozitive vândute" },
    { value: "8.5K+", label: "Clienți activi" },
    { value: "#1", label: "Marketplace tech recondiționat MD" },
  ];

  const quotes = [
    { text: '"Cea mai serioasă platformă de electronice recondiționate din Moldova."', source: "TechReview MD" },
    { text: '"Au reușit să transforme cumpărarea second-hand într-o experiență premium."', source: "Digital.md" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />
      <main className="pt-24 pb-16">
        <section className="container mx-auto px-4 mb-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Newspaper className="w-4 h-4" />
              Centru de presă
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">TechFlip în media</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Resurse, comunicate și informații pentru jurnaliști, bloggeri și parteneri media.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {facts.map((f) => (
              <div key={f.label} className="p-6 rounded-2xl border border-border bg-card text-center">
                <div className="text-3xl font-bold text-primary mb-2">{f.value}</div>
                <div className="text-sm text-muted-foreground">{f.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <div className="flex items-center justify-between mb-8 gap-4">
            <h2 className="text-3xl md:text-4xl font-bold">Ultimele noutăți</h2>
            {isAdmin && (
              <Button onClick={() => setCreateOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Adaugă noutate
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : news.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-border text-muted-foreground">
              Nu există noutăți publicate momentan.
            </div>
          ) : (
            <div className="space-y-4">
              {news.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNews(n)}
                  className="w-full text-left p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Calendar className="w-4 h-4" />
                    {formatRoDate(n.published_at)}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{n.title}</h3>
                  <p className="text-muted-foreground">{n.excerpt}</p>
                  <span className="inline-block mt-3 text-sm font-medium text-primary">
                    Citește mai mult →
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Ce spune presa</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {quotes.map((q) => (
              <div key={q.source} className="p-8 rounded-2xl border border-border bg-card">
                <Quote className="w-8 h-8 text-primary mb-4" />
                <p className="text-lg mb-4 italic">{q.text}</p>
                <p className="text-sm text-muted-foreground font-medium">— {q.source}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 mb-20 max-w-5xl">
          <div className="grid md:grid-cols-1 gap-6 max-w-2xl mx-auto">
            <div className="p-8 rounded-2xl border border-border bg-card">
              <Mail className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Contact presă</h3>
              <p className="text-muted-foreground mb-4">Pentru interviuri, declarații sau colaborări media.</p>
              <Button variant="outline" asChild>
                <a href="mailto:contact@techflip.md">contact@techflip.md</a>
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-4xl">
          <div className="rounded-3xl bg-card border border-border p-8 md:p-12">
            <h2 className="text-2xl font-bold mb-4">Despre TechFlip</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              TechFlip este platforma #1 din Republica Moldova pentru cumpărarea și vânzarea dispozitivelor electronice
              recondiționate. Fondată în 2023 la Chișinău, compania a transformat experiența de second-hand într-un
              proces premium, transparent și sigur.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Platforma combină tehnologie proprietară de evaluare instant cu o rețea de tehnicieni certificați, oferind
              clienților produse verificate în 40+ puncte, garanție 6 luni și politică de retur 30 de zile gratuit.
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {/* View dialog */}
      <Dialog open={!!selectedNews} onOpenChange={(open) => !open && setSelectedNews(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedNews && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4" />
                  {formatRoDate(selectedNews.published_at)}
                </div>
                <DialogTitle className="text-2xl leading-tight text-left">
                  {selectedNews.title}
                </DialogTitle>
                <DialogDescription className="text-left text-base text-muted-foreground pt-2">
                  {selectedNews.excerpt}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                {selectedNews.content.split("\n\n").map((paragraph, idx) => (
                  <p key={idx} className="text-foreground/90 leading-relaxed whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
              {isAdmin && (
                <DialogFooter className="mt-6">
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (confirm("Ștergi această noutate?")) {
                        deleteMutation.mutate(selectedNews.id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Șterge noutatea
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create dialog (admin) */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Adaugă o noutate</DialogTitle>
            <DialogDescription>
              Completează detaliile. Data este setată automat pe ziua de azi, dar o poți schimba.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="news-title">Titlu</Label>
              <Input
                id="news-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Titlul noutății"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="news-date">Data publicării</Label>
              <Input
                id="news-date"
                type="date"
                value={form.published_at}
                onChange={(e) => setForm({ ...form, published_at: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="news-excerpt">Rezumat scurt</Label>
              <Textarea
                id="news-excerpt"
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                placeholder="O propoziție afișată în lista de noutăți"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="news-content">Conținut complet</Label>
              <Textarea
                id="news-content"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Textul complet al articolului. Folosește un rând gol pentru paragraf nou."
                rows={10}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Anulează
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
              className="gap-2"
            >
              {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Publică noutatea
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Press;
