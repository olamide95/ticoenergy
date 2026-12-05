'use client';
/**
 * Data layer. One API, two backends:
 *  - Firebase (Auth + Firestore + Storage) in production
 *  - Browser storage when NEXT_PUBLIC_DEMO_MODE=true (previews, demos)
 * Every collection is prefixed (NEXT_PUBLIC_COLLECTION_PREFIX) so the site can share a Firebase project safely.
 */
import type { Order, Product, Project, Quote, Settings, Testimonial } from './types';
import { SEED_PRODUCTS, SEED_PROJECTS, SEED_SETTINGS, demoOrders } from './seed';
import { uid } from './format';

export const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
const P = process.env.NEXT_PUBLIC_COLLECTION_PREFIX || 'tico_';

type Coll = 'products' | 'projects' | 'orders' | 'quotes' | 'testimonials';
type Doc = { id: string; createdAt?: number };

/* ------------------------------------------------------------------ Firebase */
let fb: Promise<typeof import('./firebase')> | null = null;
const firebase = () => (fb ??= import('./firebase'));

async function fsList<T>(c: Coll): Promise<T[]> {
  const { db, f } = await firebase();
  const snap = await f.getDocs(f.query(f.collection(db, P + c), f.orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ ...(d.data() as object), id: d.id }) as T);
}
async function fsGet<T>(c: Coll, id: string): Promise<T | null> {
  const { db, f } = await firebase();
  const d = await f.getDoc(f.doc(db, P + c, id));
  return d.exists() ? ({ ...(d.data() as object), id: d.id } as T) : null;
}
async function fsSet<T extends Doc>(c: Coll, item: T) {
  const { db, f } = await firebase();
  const { id, ...rest } = item;
  await f.setDoc(f.doc(db, P + c, id), JSON.parse(JSON.stringify(rest)));
}
async function fsDel(c: Coll, id: string) {
  const { db, f } = await firebase();
  await f.deleteDoc(f.doc(db, P + c, id));
}

/* ------------------------------------------------------------------ Local (demo) */
const LKEY = 'tico_demo_v1';
type LocalDB = Record<Coll, Doc[]> & { settings: Settings };
let mem: LocalDB | null = null;
function local(): LocalDB {
  if (mem) return mem;
  try { const raw = localStorage.getItem(LKEY); if (raw) return (mem = JSON.parse(raw)); } catch {}
  mem = {
    products: SEED_PRODUCTS, projects: SEED_PROJECTS, orders: demoOrders(SEED_PRODUCTS),
    quotes: [
      { id: 'q1', name: 'Engr. Halima Sani', role: 'Head of Projects', organisation: 'Sample State Rural Electrification Agency', phone: '08031234567', email: 'projects@example.gov.ng', city: 'Kaduna', segment: 'Street lighting', reference: 'RFQ/2026/114', locations: '6 LGAs, 38 km of roads', scope: '420 all-in-one 200 W street lights, supply and installation', timeline: 'Q1 2027', budget: '', message: 'Please send a proposal with BoQ and delivery schedule.', sizing: null, status: 'new', createdAt: Date.now() - 36e5 * 5 } as Quote,
      { id: 'q2', name: 'Dr. Musa Danjuma', role: 'Director, Works', organisation: 'Sample Federal University', phone: '08098765432', city: 'Jos', segment: 'Education', locations: 'Main campus', scope: 'Solar + 250 kWh storage for lecture halls and hostels', timeline: '2027 budget cycle', message: 'Need a feasibility study and budgetary quotation.', sizing: null, status: 'contacted', createdAt: Date.now() - 864e5 * 2 } as Quote,
    ],
    testimonials: [],
    settings: SEED_SETTINGS,
  };
  persist();
  return mem;
}
function persist() { try { localStorage.setItem(LKEY, JSON.stringify(mem)); } catch {} }
export function resetDemo() { try { localStorage.removeItem(LKEY); } catch {} mem = null; }

/* ------------------------------------------------------------------ Generic API */
async function list<T extends Doc>(c: Coll): Promise<T[]> {
  if (DEMO) return [...(local()[c] as T[])].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  return fsList<T>(c);
}
async function save<T extends Doc>(c: Coll, item: T): Promise<T> {
  const doc = { ...item, id: item.id || uid(), createdAt: item.createdAt || Date.now() };
  if (DEMO) {
    const arr = local()[c];
    const i = arr.findIndex(x => x.id === doc.id);
    if (i >= 0) arr[i] = doc; else arr.unshift(doc);
    persist();
  } else await fsSet(c, doc);
  return doc;
}
async function remove(c: Coll, id: string) {
  if (DEMO) { const db = local(); (db[c] as Doc[]) = db[c].filter(x => x.id !== id); persist(); }
  else await fsDel(c, id);
}

/* Public reads fall back to seed content if Firebase is unreachable or empty,
   so the storefront never renders blank. */
async function safe<T>(fn: () => Promise<T[]>, fallback: T[]): Promise<T[]> {
  try { const r = await fn(); return r.length ? r : fallback; } catch (e) { console.warn('[store] fallback', e); return fallback; }
}

export const api = {
  products: {
    list: (all = false) => safe(() => list<Product>('products'), SEED_PRODUCTS).then(r => all ? r : r.filter(p => p.published)),
    adminList: () => list<Product>('products'),
    bySlug: async (slug: string) => (await api.products.list(true)).find(p => p.slug === slug) ?? null,
    save: (p: Product) => save('products', p),
    remove: (id: string) => remove('products', id),
  },
  projects: {
    list: (all = false) => safe(() => list<Project>('projects'), SEED_PROJECTS).then(r => all ? r : r.filter(p => p.published)),
    adminList: () => list<Project>('projects'),
    save: (p: Project) => save('projects', p),
    remove: (id: string) => remove('projects', id),
  },
  orders: {
    list: () => list<Order>('orders'),
    save: (o: Order) => save('orders', o),
    remove: (id: string) => remove('orders', id),
    get: async (id: string) => DEMO ? (local().orders as Order[]).find(o => o.id === id) ?? null : fsGet<Order>('orders', id),
  },
  quotes: {
    list: () => list<Quote>('quotes'),
    save: (q: Quote) => save('quotes', q),
    remove: (id: string) => remove('quotes', id),
  },
  testimonials: {
    list: (all = false) => safe(() => list<Testimonial>('testimonials'), []).then(r => all ? r : r.filter(t => t.published)),
    save: (t: Testimonial) => save('testimonials', t),
    remove: (id: string) => remove('testimonials', id),
  },
  settings: {
    get: async (): Promise<Settings> => {
      if (DEMO) return local().settings;
      try {
        const { db, f } = await firebase();
        const d = await f.getDoc(f.doc(db, P + 'config', 'settings'));
        return d.exists() ? { ...SEED_SETTINGS, ...(d.data() as Settings) } : SEED_SETTINGS;
      } catch { return SEED_SETTINGS; }
    },
    save: async (s: Settings) => {
      if (DEMO) { local().settings = s; persist(); return; }
      const { db, f } = await firebase();
      await f.setDoc(f.doc(db, P + 'config', 'settings'), s);
    },
  },
  /** Seed the catalogue + portfolio into an empty Firebase project (no fake sales). */
  seed: async () => {
    for (const p of SEED_PRODUCTS) await save('products', p);
    for (const p of SEED_PROJECTS) await save('projects', p);
    await api.settings.save(SEED_SETTINGS);
  },
};

/* ------------------------------------------------------------------ Uploads */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const small = await downscale(file, 1800);
  if (DEMO) return small.dataUrl;
  const { storage, s } = await firebase();
  const r = s.ref(storage, `${P}${folder}/${Date.now()}-${file.name.replace(/[^\w.]+/g, '_')}`);
  await s.uploadBytes(r, small.blob, { contentType: 'image/jpeg' });
  return s.getDownloadURL(r);
}

function downscale(file: File, max: number): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', DEMO ? 0.72 : 0.86);
      c.toBlob(b => (b ? res({ blob: b, dataUrl }) : rej(new Error('encode failed'))), 'image/jpeg', 0.86);
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

/* ------------------------------------------------------------------ Auth */
export type AdminUser = { email: string; uid: string };
const DEMO_USER_KEY = 'tico_demo_admin';

export const auth = {
  onChange(cb: (u: AdminUser | null) => void): () => void {
    if (DEMO) {
      let u: AdminUser | null = null;
      try { u = JSON.parse(sessionStorage.getItem(DEMO_USER_KEY) || 'null'); } catch {}
      cb(u);
      return () => {};
    }
    let off = () => {};
    firebase().then(({ auth: a, au }) => {
      off = au.onAuthStateChanged(a, async user => {
        if (!user) return cb(null);
        // Only accounts listed in <prefix>admins/{uid} may enter the dashboard.
        const ok = await isAdmin(user.uid);
        cb(ok ? { email: user.email || '', uid: user.uid } : null);
        if (!ok) await au.signOut(a);
      });
    });
    return () => off();
  },
  async signIn(email: string, password: string) {
    if (DEMO) { try { sessionStorage.setItem(DEMO_USER_KEY, JSON.stringify({ email, uid: 'demo' })); } catch {} return; }
    const { auth: a, au } = await firebase();
    const cred = await au.signInWithEmailAndPassword(a, email, password);
    if (!(await isAdmin(cred.user.uid))) { await au.signOut(a); throw new Error('This account is not an administrator.'); }
  },
  async signOut() {
    if (DEMO) { try { sessionStorage.removeItem(DEMO_USER_KEY); } catch {} return; }
    const { auth: a, au } = await firebase();
    await au.signOut(a);
  },
};

async function isAdmin(id: string) {
  try {
    const { db, f } = await firebase();
    return (await f.getDoc(f.doc(db, P + 'admins', id))).exists();
  } catch { return false; }
}
