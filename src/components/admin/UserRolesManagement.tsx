import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldOff, Search, Loader2, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface UserWithRole {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  is_admin: boolean;
}

const UserRolesManagement = () => {
  const [search, setSearch] = useState('');
  const [confirmAction, setConfirmAction] = useState<{ user: UserWithRole; promote: boolean } | null>(null);
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users-with-roles'],
    queryFn: async () => {
      const { data: profiles, error: profErr } = await supabase
        .from('profiles')
        .select('id, email, full_name, phone, created_at')
        .order('created_at', { ascending: false });
      if (profErr) throw profErr;

      const { data: roles, error: roleErr } = await supabase
        .from('user_roles')
        .select('user_id, role');
      if (roleErr) throw roleErr;

      const adminIds = new Set(roles.filter(r => r.role === 'admin').map(r => r.user_id));
      return (profiles || []).map(p => ({ ...p, is_admin: adminIds.has(p.id) })) as UserWithRole[];
    },
  });

  const toggleAdminMutation = useMutation({
    mutationFn: async ({ userId, makeAdmin }: { userId: string; makeAdmin: boolean }) => {
      if (makeAdmin) {
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: userId, role: 'admin' });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId)
          .eq('role', 'admin');
        if (error) throw error;
      }
    },
    onSuccess: (_, vars) => {
      toast.success(vars.makeAdmin ? 'Rol admin atribuit' : 'Rol admin retras');
      queryClient.invalidateQueries({ queryKey: ['admin-users-with-roles'] });
      setConfirmAction(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Operațiunea a eșuat');
    },
  });

  const filtered = (users || []).filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.email?.toLowerCase().includes(q) ||
      u.full_name?.toLowerCase().includes(q) ||
      u.phone?.includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-foreground">Gestionare Utilizatori & Roluri</h2>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Caută după email, nume, telefon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <UserIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Niciun utilizator găsit</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Nume</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Email</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Telefon</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Înregistrat</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Rol</th>
                  <th className="text-right px-6 py-4 text-sm font-medium text-muted-foreground">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">{u.full_name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {u.phone ? `+373 ${u.phone}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString('ro-RO')}
                    </td>
                    <td className="px-6 py-4">
                      {u.is_admin ? (
                        <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                          <ShieldCheck className="w-3 h-3 mr-1" />
                          Admin
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Utilizator</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.is_admin ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmAction({ user: u, promote: false })}
                          className="text-destructive border-destructive/30 hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <ShieldOff className="w-4 h-4 mr-1" />
                          Retrage Admin
                        </Button>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => setConfirmAction({ user: u, promote: true })}
                        >
                          <ShieldCheck className="w-4 h-4 mr-1" />
                          Fă Admin
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AlertDialog open={!!confirmAction} onOpenChange={(o) => !o && setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.promote ? 'Atribuie rol Admin?' : 'Retrage rolul Admin?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.promote
                ? `Utilizatorul ${confirmAction.user.email} va avea acces complet la panoul de administrare.`
                : `Utilizatorul ${confirmAction?.user.email} nu va mai putea accesa panoul de administrare.`}
              <br /><br />
              Modificarea va fi vizibilă după ce utilizatorul se reconectează.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anulează</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmAction) {
                  toggleAdminMutation.mutate({
                    userId: confirmAction.user.id,
                    makeAdmin: confirmAction.promote,
                  });
                }
              }}
              disabled={toggleAdminMutation.isPending}
            >
              {toggleAdminMutation.isPending ? 'Se procesează...' : 'Confirmă'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserRolesManagement;
