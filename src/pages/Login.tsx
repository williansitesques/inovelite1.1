import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEffect } from 'react';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});

export default function Login() {
  const navigate = useNavigate();
  const loc = useLocation();
  const hydrate = useAuth((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { remember: true },
  });

  async function onSubmit(v: any) {
    try {
      await useAuth.getState().login(v.email, v.password, !!v.remember);
      toast.success('Bem-vindo!');
      navigate((loc.state as any)?.from || '/');
    } catch (e: any) {
      toast.error(e.message || 'Falha no login');
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4 border rounded-lg p-6 bg-card">
        <div>
          <Label>Email</Label>
          <Input type="email" autoComplete="username" {...register('email')} />
        </div>
        <div>
          <Label>Senha</Label>
          <Input type="password" autoComplete="current-password" {...register('password')} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('remember')} /> Lembrar de mim
        </label>
        <Button type="submit" disabled={isSubmitting} className="w-full">Entrar</Button>
      </form>
    </div>
  );
}

