'use client';
import { useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const sb = getSupabase();
    if (!sb) { setError('Supabase is not configured. Check the environment variables.'); return; }
    setLoading(true);

    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { setError('Invalid email or password.'); setLoading(false); return; }

    // Verificăm că acest cont este într-adevăr administrator
    const { data: isAdmin, error: adminError } = await sb.rpc('is_admin');
    if (adminError) {
      setError(`Signed in, but the admin check failed: ${adminError.message}`);
      setLoading(false);
      return;
    }
    if (!isAdmin) {
      await sb.auth.signOut();
      setError('This account is not an administrator.');
      setLoading(false);
      return;
    }

    // Navigare completă, ca pagina să pornească cu cookie-urile de login noi
    window.location.assign('/admin');
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={submit} className="panel w-full max-w-md space-y-8 p-10">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-wide">Alex Gruia — Admin</h1>
          <p className="mt-2 text-sm text-neutral-500">Private area. Sign in to manage availability.</p>
        </div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" /></div>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={loading} className="btn btn-solid w-full">{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}