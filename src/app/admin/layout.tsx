'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Receipt, Package, Images, Inbox, MessageSquareQuote, Settings, LogOut, ExternalLink, Menu, X, Loader2 } from 'lucide-react';
import { auth, DEMO, type AdminUser } from '@/lib/store';
import { LogoMark } from '@/components/Logo';

const NAV = [
  { href: '/admin/', label: 'Overview', I: LayoutDashboard },
  { href: '/admin/sales/', label: 'Sales & orders', I: Receipt },
  { href: '/admin/products/', label: 'Products', I: Package },
  { href: '/admin/projects/', label: 'Projects', I: Images },
  { href: '/admin/quotes/', label: 'Proposals & leads', I: Inbox },
  { href: '/admin/testimonials/', label: 'Testimonials', I: MessageSquareQuote },
  { href: '/admin/settings/', label: 'Settings', I: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  const router = useRouter();
  const [state, setState] = useState<{ user: AdminUser | null; path: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const isLogin = path.startsWith('/admin/login');

  useEffect(() => auth.onChange(u => setState({ user: u, path })), [path]);
  // Only redirect on a check made for the current page, never a stale one.
  const user = state && state.path === path ? state.user : undefined;
  useEffect(() => { if (user === null && !isLogin) router.replace('/admin/login/'); }, [user, isLogin, router]);
  const setUser = (u: AdminUser | null) => setState({ user: u, path });
  useEffect(() => setMenu(false), [path]);

  if (isLogin) return <>{children}</>;
  if (!user) return <div className="grid min-h-screen place-items-center bg-[#F4F6FB]"><Loader2 className="animate-spin text-tico" /></div>;

  const Side = (
    <nav className="flex h-full flex-col bg-tico-night text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <LogoMark className="h-9 w-9" />
        <div className="leading-tight"><p className="font-black" style={{ fontStretch: '120%' }}>TICO</p><p className="text-[12px] text-white/55">Owner dashboard</p></div>
      </div>
      <ul className="flex-1 space-y-1 px-3">
        {NAV.map(({ href, label, I }) => {
          const active = href === '/admin/' ? path === '/admin/' || path === '/admin' : path.startsWith(href.replace(/\/$/, ''));
          return (
            <li key={href}><Link href={href} className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition ${active ? 'bg-white text-tico-night' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}><I size={18} />{label}</Link></li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[14px] text-white/70 hover:bg-white/10"><ExternalLink size={16} />View website</Link>
        <button onClick={async () => { await auth.signOut(); setUser(null); }} className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-[14px] text-white/70 hover:bg-white/10"><LogOut size={16} />Sign out</button>
        <p className="truncate px-3 pt-2 text-[12px] text-white/40">{user.email}</p>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{Side}</aside>
      {menu && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-ink/40" onClick={() => setMenu(false)} /><div className="absolute inset-y-0 left-0 w-72">{Side}</div></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/85 px-4 backdrop-blur lg:px-8">
          <button onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-lg border border-line lg:hidden" aria-label="Menu">{menu ? <X size={18} /> : <Menu size={18} />}</button>
          <p className="text-[15px] font-semibold text-ink/70">Tico Energy Limited</p>
          {DEMO && <span className="ml-auto rounded-full bg-flare-soft px-3 py-1 text-[12px] font-semibold text-[#B44200]">Demo mode · sample data in this browser</span>}
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
