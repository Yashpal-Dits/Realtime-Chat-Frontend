import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { authApi } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AmbientBackground } from '@/components/ambient-background';
import { ThemeToggle } from '@/components/theme-toggle';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  code: z.string().min(4, 'Enter the verification code'),
});
type FormValues = z.infer<typeof schema>;

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEmail = (location.state as { email?: string } | null)?.email ?? '';
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: initialEmail, code: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await authApi.verifyEmail(values);
      toast.success('Email verified — you can sign in now.');
      navigate('/login');
    } catch (err) {
      toast.error((err as Error).message ?? 'Verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    const email = getValues('email');
    if (!email) {
      toast.error('Enter your email first');
      return;
    }
    setResending(true);
    try {
      await authApi.resendVerification({ email });
      toast.success('A new verification code was sent.');
    } catch (err) {
      toast.error((err as Error).message ?? 'Could not resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative flex min-h-full items-center justify-center p-4">
      <AmbientBackground />
      <ThemeToggle className="absolute right-4 top-4" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card w-full max-w-md p-8"
      >
        <h1 className="text-2xl font-semibold">Verify your email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the code we sent to confirm your account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" className="glass-input" {...register('email')} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="code">Verification code</Label>
            <Input id="code" placeholder="123456" className="glass-input" {...register('code')} />
            {errors.code && <p className="text-xs text-destructive">{errors.code.message}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Verifying…' : 'Verify email'}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button type="button" onClick={onResend} disabled={resending} className="text-muted-foreground hover:text-primary hover:underline">
            {resending ? 'Resending…' : 'Resend code'}
          </button>
          <Link to="/login" className="text-primary hover:underline">
            Back to sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
