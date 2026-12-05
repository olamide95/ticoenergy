'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2 } from 'lucide-react';
import { auth, DEMO } from '@/lib/store';
import { Logo } from '@/components/Logo';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO ? 'owner@ticoenergy.ng' : '');
  const [pw, setPw] = useState(DEMO ? 'demo-password' : '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await auth.signIn(email, pw); router.replace('/admin/'); }
    catch (e) { setErr((e as Error).message.replace('Firebase: ', '')); setBusy(false); }
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-tico-night lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/warehouse-floor.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-tico-night via-tico-night/40" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="display text-5xl">Run the business from one screen.</p>
          <p className="mt-4 max-w-md text-white/70">Revenue, orders, stock, projects and quote requests — updated the moment a customer acts.</p>
        </div>
      </div>
      <div className="grid place-items-center bg-paper p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <Logo />
          <h1 className="mt-10 text-3xl font-extrabold" style={{ fontStretch: '112%' }}>Owner sign in</h1>
          <p className="mt-2 text-ink/60">{DEMO ? 'Demo mode: any email and password will open the dashboard.' : 'Use the administrator account set up in Firebase.'}</p>
          <label className="mt-8 block"><span className="label">Email</span><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="field" autoComplete="username" /></label>
          <label className="mt-4 block"><span className="label">Password</span><input type="password" required value={pw} onChange={e => setPw(e.target.value)} className="field" autoComplete="current-password" /></label>
          {err && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
          <button disabled={busy} className="btn-blue mt-6 w-full">{busy ? <Loader2 className="animate-spin" size={18} /> : <Lock size={16} />}Sign in</button>
        </form>
      </div>
    </div>
  );
}
