import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Phone, Loader2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { toast } from 'sonner';
import googleLogo from '@/assets/brands/google.svg';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'signin' | 'signup';
}

const AuthModal = ({ isOpen, onClose, defaultMode = 'signin' }: AuthModalProps) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(defaultMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth('google', {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw new Error(result.error.message || 'Autentificare Google eșuată');
      if (result.redirected) return;
      toast.success('Bine ai revenit!');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Autentificare Google eșuată');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success('Link-ul de resetare a fost trimis pe email!');
        setMode('signin');
        resetForm();
      } else if (mode === 'signup') {
        if (!acceptedTerms) {
          throw new Error('Trebuie să accepți Termenii și Condițiile pentru a crea cont');
        }
        const cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length !== 8) {
          throw new Error('Numărul de telefon trebuie să aibă exact 8 cifre');
        }
        const { error } = await signUp(email, password, fullName, cleanPhone);
        if (error) throw error;
        toast.success('Cont creat cu succes!');
        onClose();
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        toast.success('Bine ai revenit!');
        onClose();
      }
    } catch (error: any) {
      toast.error(error.message || 'Autentificare eșuată');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setAcceptedTerms(false);
  };

  const switchMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    resetForm();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md"
            >
              <div className="bg-card rounded-2xl border border-border/50 shadow-card p-8 relative">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {mode === 'signin' ? 'Bine Ai Revenit' : mode === 'signup' ? 'Creează Cont' : 'Resetare Parolă'}
                  </h2>
                  <p className="text-muted-foreground">
                    {mode === 'signin'
                      ? 'Autentifică-te pentru a urmări comenzile și plățile'
                      : mode === 'signup'
                      ? 'Începe să vinzi dispozitivele tale astăzi'
                      : 'Introdu adresa de email pentru a primi link-ul de resetare'}
                  </p>
                </div>

                {mode !== 'forgot' && (
                  <>
                    <Button
                      type="button"
                      variant="hero-outline"
                      size="lg"
                      className="w-full"
                      onClick={handleGoogleSignIn}
                      disabled={googleLoading || loading}
                    >
                      {googleLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <img src={googleLogo} alt="Google" className="w-5 h-5" />
                          Continuă cu Google
                        </>
                      )}
                    </Button>
                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">sau</span>
                      </div>
                    </div>
                  </>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Nume Complet</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <Input
                            id="fullName"
                            type="text"
                            placeholder="Ion Popescu"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="pl-10"
                            maxLength={100}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Număr de Telefon</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <span className="absolute left-10 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">+373</span>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="69123456"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 8))}
                            className="pl-20"
                            maxLength={8}
                            required
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">8 cifre, fără prefixul țării</p>
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="tu@exemplu.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {mode !== 'forgot' && (
                    <div className="space-y-2">
                      <Label htmlFor="password">Parolă</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 pr-10"
                          minLength={6}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label={showPassword ? 'Ascunde parola' : 'Afișează parola'}
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'signin' && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => { setMode('forgot'); resetForm(); }}
                        className="text-sm text-primary hover:underline"
                      >
                        Ai uitat parola?
                      </button>
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div className="flex items-start gap-2">
                      <input
                        id="acceptTerms"
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-1 w-4 h-4 rounded border-border accent-primary cursor-pointer"
                        required
                      />
                      <Label htmlFor="acceptTerms" className="text-sm font-normal text-muted-foreground cursor-pointer leading-snug">
                        Sunt de acord cu{' '}
                        <a
                          href="/terms-and-conditions"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open('/terms-and-conditions', '_blank', 'noopener,noreferrer');
                            e.preventDefault();
                          }}
                          className="text-primary hover:underline font-medium cursor-pointer"
                        >
                          Termenii și Condițiile
                        </a>
                      </Label>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="hero"
                    size="lg"
                    className="w-full"
                    disabled={loading || (mode === 'signup' && !acceptedTerms)}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : mode === 'signin' ? (
                      'Autentificare'
                    ) : mode === 'signup' ? (
                      'Creează Cont'
                    ) : (
                      'Trimite Link de Resetare'
                    )}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  {mode === 'forgot' ? (
                    <p className="text-muted-foreground">
                      Înapoi la{' '}
                      <button
                        type="button"
                        onClick={() => { setMode('signin'); resetForm(); }}
                        className="text-primary font-medium hover:underline"
                      >
                        Autentificare
                      </button>
                    </p>
                  ) : (
                    <p className="text-muted-foreground">
                      {mode === 'signin' ? 'Nu ai cont? ' : 'Ai deja cont? '}
                      <button
                        type="button"
                        onClick={switchMode}
                        className="text-primary font-medium hover:underline"
                      >
                        {mode === 'signin' ? 'Înregistrează-te' : 'Autentifică-te'}
                      </button>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
