'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Wrench, Headset, PackageCheck, Ruler, Truck, Zap, ClipboardCheck, MessageCircle, Quote as QuoteIcon, Landmark, FileCheck2, MapPinned, Lightbulb, HeartPulse, GraduationCap, Droplets, Network, Factory } from 'lucide-react';
import { RoadScene } from '@/components/RoadScene';
import { SunScene } from '@/components/SunScene';
import { Reveal, SectionHead } from '@/components/Reveal';
import { ProductCard } from '@/components/ProductCard';
import { ProductArt } from '@/components/ProductArt';
import { Faq } from '@/components/Faq';
import { CountUp } from '@/components/CountUp';
import { api } from '@/lib/store';
import { useAsync, useSettings } from '@/lib/hooks';
import { waLink } from '@/lib/format';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Credentials />
      <PublicSector />
      <NightShift />
      <Categories />
      <Featured />
      <Solutions />
      <Process />
      <Projects />
      <Why />
      <Testimonials />
      <FaqBand />
      <Closing />
    </>
  );
}

/* ---------------------------------------------------------------- Hero */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full bg-tico-sky blur-3xl" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.35]" aria-hidden>
          <defs><pattern id="hero-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="#1537A6" strokeOpacity=".08" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)" />
        </svg>
      </div>
      <div className="wrap grid items-center gap-10 pb-16 pt-8 lg:grid-cols-[1fr_1.08fr] lg:gap-14 lg:pb-24 lg:pt-14">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="chip mb-6 !border-tico/15 !bg-tico-sky !text-tico-deep">
            <span className="h-2 w-2 rounded-full bg-leaf" /> SolarPro Partner Distributor · Abuja
          </motion.p>
          <h1 className="display text-[clamp(2.4rem,4.8vw,3.9rem)]">
            {['Solar power for', 'public', 'infrastructure,'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.1 + i * 0.09, ease: [0.2, 0.75, 0.2, 1] }}>{line}</motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-2">
              <motion.span className="relative inline-block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.37, ease: [0.2, 0.75, 0.2, 1] }}>
                at scale.
                <svg viewBox="0 0 300 20" className="absolute -bottom-1 left-0 h-4 w-full" preserveAspectRatio="none" aria-hidden>
                  <path d="M3 14C60 4 140 3 297 9" stroke="#FF6B1A" strokeWidth="6" fill="none" strokeLinecap="round" className="draw" />
                </svg>
              </motion.span>
            </span>
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }} className="lead mt-7">
            Tico Energy delivers solar and storage projects for government, institutions and large organisations: street lighting for roads and estates, power for health centres, schools and public buildings, and industrial-scale storage. Engineering, supply, installation and maintenance under one contract.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.6 }} className="mt-9 flex flex-wrap gap-3">
            <Link href="/government/#proposal" className="btn-primary">Request a proposal <ArrowRight size={18} /></Link>
            <Link href="/government/" className="btn-ghost">Government & projects</Link>
          </motion.div>
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }} className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 text-[13px] font-medium text-ink/70">
            {[[Landmark, 'Government & public contracts'], [MapPinned, 'Multi-site, nationwide delivery'], [FileCheck2, 'Tender-ready documentation']].map(([I, l]) => {
              const Icon = I as typeof Landmark;
              return <li key={l as string} className="flex flex-col gap-2"><Icon size={20} className="text-tico" />{l as string}</li>;
            })}
          </motion.ul>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] }}>
          <SunScene />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Credentials marquee */
function Credentials() {
  const items = ['SolarPro Partner Distributor', 'Solis inverters', 'Hailei · SolarPro storage', 'RC 1735702', 'Central Business District, Abuja', 'Supply · Installation · Maintenance', 'Residential · Commercial · Industrial · Institutional'];
  return (
    <section className="overflow-hidden border-y border-tico-deep bg-tico py-5 text-white" aria-label="Credentials">
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap pr-12">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-12 text-lg font-semibold" style={{ fontStretch: '115%' }} aria-hidden={i >= items.length}>
            {t}<Zap size={16} className="text-flare" fill="currentColor" />
          </span>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Public sector */
function PublicSector() {
  const sectors = [
    [Lightbulb, 'Street lighting'], [HeartPulse, 'Health facilities'], [GraduationCap, 'Schools & universities'],
    [Landmark, 'Government buildings'], [Droplets, 'Solar boreholes'], [Network, 'Mini-grids'], [Factory, 'Industrial storage'],
  ] as const;
  return (
    <section className="wrap py-20 lg:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-[28px] shadow-lift ring-1 ring-black/5"><RoadScene /></div>
        </Reveal>
        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="kicker mb-4"><span className="h-2 w-2 rounded-full bg-flare" />Government & large-scale projects</p>
            <h2 className="h2">Contracts for ministries, agencies and the organisations that serve the public.</h2>
            <p className="lead mt-5">From hundreds of street lights along a highway to storage that keeps a teaching hospital running, we take projects from site survey and bill of quantities through installation, commissioning and maintenance.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="mt-8 flex flex-wrap gap-2">
              {sectors.map(([I, t]) => <li key={t} className="chip !py-2 !text-[14px]"><I size={15} className="text-tico" />{t}</li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.15}>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {[['Design', 'Survey, drawings and BoQ'], ['Deliver', 'Supply and install across sites'], ['Maintain', 'O&M after handover']].map(([k, v]) => (
                <div key={k}><dt className="text-lg font-extrabold text-tico" style={{ fontStretch: '115%' }}>{k}</dt><dd className="mt-1 text-[14px] text-ink/60">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/government/" className="btn-blue">How we deliver contracts <ArrowRight size={18} /></Link>
              <Link href="/government/#proposal" className="btn-ghost">Send an RFQ</Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Categories bento */
function Categories() {
  const tiles = [
    { c: 'inverters', t: 'Inverters', d: 'Solis off-grid and hybrid', img: '/img/solis-inverter-stock.jpg', cls: 'lg:col-span-5 lg:row-span-2' },
    { c: 'batteries', t: 'Lithium batteries', d: 'SolarPro 15 kWh LiFePO4', img: '/img/warehouse-floor.jpg', cls: 'lg:col-span-7' },
    { c: 'storage', t: 'Commercial storage', d: 'Up to 125 kWh per cabinet', img: '/img/solis-storage-install.jpg', cls: 'lg:col-span-4' },
    { c: 'streetlights', t: 'Solar street lights', d: 'All-in-one, no trenching', img: '/img/streetlight-allinone.jpg', cls: 'lg:col-span-3' },
  ];
  return (
    <section className="wrap py-20 lg:py-28">
      <SectionHead kicker="What we supply" title="Everything between the sun and your sockets." lead="Stocked in Abuja and delivered nationwide. Buy a single component, or let us design and install the complete system."
        action={<Link href="/shop/" className="btn-ghost">Browse the catalogue <ArrowRight size={18} /></Link>} />
      <div className="grid auto-rows-[260px] gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {tiles.map((x, i) => (
          <Reveal key={x.c} delay={i * 0.06} className={x.cls}>
            <Link href={`/shop/?c=${x.c}`} className="group relative block h-full overflow-hidden rounded-[24px] bg-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-[1.2s] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                <div>
                  <h3 className="text-2xl font-extrabold" style={{ fontStretch: '115%' }}>{x.t}</h3>
                  <p className="mt-1 text-[15px] text-white/75">{x.d}</p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45 group-hover:bg-flare group-hover:text-white"><ArrowUpRight size={18} /></span>
              </div>
            </Link>
          </Reveal>
        ))}
        <Reveal delay={0.24} className="sm:col-span-2 lg:col-span-12">
          <Link href="/shop/?c=panels" className="group relative flex h-full items-center overflow-hidden rounded-[24px] bg-tico-sky p-6">
            <div className="relative z-10 max-w-[60%] sm:max-w-md lg:pl-6">
              <h3 className="text-2xl font-extrabold text-tico-deep" style={{ fontStretch: '115%' }}>Solar panels & accessories</h3>
              <p className="mt-2 text-[15px] text-ink/65">550 W mono modules, rails, breakers and PV cable.</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-tico">Shop panels <ArrowRight size={16} /></span>
            </div>
            <ProductArt category="panels" className="absolute -right-6 top-1/2 h-[130%] -translate-y-1/2 transition lg:right-[12%] duration-700 group-hover:-rotate-3 group-hover:scale-105" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Featured */
function Featured() {
  const { data, loading } = useAsync(() => api.products.list(), []);
  const items = (data ?? []).filter(p => p.featured).slice(0, 4);
  return (
    <section className="bg-tico-mist py-20 lg:py-28">
      <div className="wrap">
        <SectionHead kicker="In stock now" title="Popular with our customers." action={<Link href="/shop/" className="btn-ghost">View all products <ArrowRight size={18} /></Link>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[460px] animate-pulse rounded-[22px] bg-white" />)
            : items.map((p, i) => <Reveal key={p.id} delay={i * 0.07}><ProductCard p={p} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Night shift (BESS) */
function NightShift() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const specs = [
    ['Nominal voltage', '409.6 V'], ['Operating range', '371.2 – 460.8 V'], ['Standard charge', '0.5C'],
    ['Cycle life', '8,000 cycles'], ['Depth of discharge', '90%'], ['Cabinet', '1050 × 1050 × 2100 mm'],
  ];
  return (
    <section ref={ref} className="relative overflow-hidden bg-tico-night py-24 text-white lg:py-32">
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 40 }).map((_, i) => (
          <span key={i} className="absolute h-[2px] w-[2px] rounded-full bg-white" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, opacity: 0.15 + ((i * 7) % 10) / 25 }} />
        ))}
        <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tico/30 blur-[120px]" />
      </div>
      <div className="wrap relative grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="kicker mb-4 !text-flare"><span className="h-2 w-2 rounded-full bg-flare" />Commercial energy storage</p>
            <h2 className="h2 text-white">When the grid sleeps, storage takes the night shift.</h2>
            <p className="lead mt-6 !text-white/70">The SolarPro 125 kWh all-in-one cabinet keeps estates, factories, hospitals and schools running through outages, with fire protection, modular battery packs and C4 anti-corrosion built in.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-10 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] backdrop-blur">
              <div className="flex items-end justify-between gap-4 border-b border-white/10 p-6">
                <div>
                  <p className="text-sm text-white/60">Energy per cabinet</p>
                  <p className="text-[clamp(3rem,7vw,5rem)] font-black leading-none text-flare" style={{ fontStretch: '125%' }}><CountUp to={125} /><span className="ml-2 text-2xl text-white">kWh</span></p>
                </div>
                <p className="hidden text-right font-mono text-xs text-white/50 sm:block">ES-P125<br />LiFePO4 · high voltage</p>
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-3">
                {specs.map(([k, v]) => (
                  <div key={k} className="border-b border-r border-white/10 p-4 [&:nth-child(3n)]:sm:border-r-0">
                    <dt className="text-[12px] text-white/50">{k}</dt>
                    <dd className="num mt-1 font-mono text-[15px]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
          <Reveal delay={0.2} className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact/?product=hailei-solarpro-125kwh-bess" className="btn-primary">Request commercial pricing</Link>
            <Link href="/shop/item/?slug=hailei-solarpro-125kwh-bess" className="btn border border-white/25 text-white hover:bg-white/10">Full specification</Link>
          </Reveal>
        </div>
        <motion.div style={{ y }} className="relative mx-auto w-full max-w-md">
          <div className="absolute inset-x-10 bottom-0 h-16 rounded-full bg-flare/40 blur-3xl" />
          <div className="relative overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_40px_120px_-30px_rgba(255,107,26,.5)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/bess-125kwh.jpg" alt="SolarPro 125 kWh all-in-one battery energy storage cabinet" className="mx-auto max-h-[520px] w-auto" />
          </div>
          <div className="absolute -left-4 top-10 hidden rounded-2xl bg-white px-4 py-3 text-ink shadow-xl sm:block">
            <p className="text-[12px] font-semibold text-ink/50">Built-in</p><p className="font-bold">Fire suppression</p>
          </div>
          <div className="absolute -right-4 bottom-16 hidden rounded-2xl bg-white px-4 py-3 text-ink shadow-xl sm:block">
            <p className="text-[12px] font-semibold text-ink/50">Rated</p><p className="font-bold">C4 anti-corrosion</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Solutions */
const SEGMENTS = [
  { k: 'Government', img: '/img/streetlights-warehouse.jpg', t: 'Roads, health centres, schools and public buildings.', d: 'Street lighting programmes, solar for primary health centres and hospitals, schools, secretariats and security installations, delivered across multiple sites and states.', inc: ['All-in-one street lights in volume', 'Facility solar and storage', 'Survey, design and BoQ', 'Operation and maintenance'] },
  { k: 'Commercial', img: '/img/solis-storage-install.jpg', t: 'Open for business through every outage.', d: 'Offices, shops, hotels and clinics cut diesel spend with three-phase hybrid systems and cabinet storage.', inc: ['Three-phase hybrid inverters', 'Cabinet storage', 'Load and diesel audit', 'Maintenance plan'] },
  { k: 'Industrial', img: '/img/bess-125kwh.jpg', t: 'Storage at plant and campus scale.', d: 'High-voltage BESS from 125 kWh per cabinet, engineered around production loads and generator sync.', inc: ['125 kWh all-in-one cabinets', 'Fire protection', 'Engineering design', 'Commissioning'] },
  { k: 'Residential', img: '/img/warehouse-floor.jpg', t: 'Quiet nights, no generator.', d: 'Hybrid inverter, lithium storage and rooftop panels for homes and estates, from a single duplex to a full housing development.', inc: ['Inverter from 3.5 kVA', 'SolarPro 15 kWh lithium storage', 'Rooftop array and protection', 'Monitoring and handover'] },
];
function Solutions() {
  const [i, setI] = useState(0);
  const s = SEGMENTS[i];
  return (
    <section id="solutions" className="bg-white py-20 lg:py-28">
      <div className="wrap">
        <SectionHead kicker="Solutions" title="Built for how you use power." />
        <div role="tablist" className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {SEGMENTS.map((x, n) => (
            <button key={x.k} role="tab" aria-selected={i === n} onClick={() => setI(n)}
              className={`relative min-h-[48px] shrink-0 rounded-full px-6 text-[15px] font-semibold transition ${i === n ? 'text-white' : 'bg-tico-mist text-ink/70 hover:text-ink'}`}>
              {i === n && <motion.span layoutId="seg" className="absolute inset-0 rounded-full bg-tico" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="relative">{x.k}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={s.k} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}
            className="grid overflow-hidden rounded-[28px] border border-line bg-paper lg:grid-cols-2">
            <div className="relative min-h-[300px] bg-tico-mist">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.img} alt="" className={`absolute inset-0 h-full w-full ${s.k === 'Industrial' ? 'object-contain p-8' : 'object-cover'}`} />
            </div>
            <div className="p-8 sm:p-12">
              <h3 className="display text-[clamp(1.8rem,3.4vw,2.6rem)]">{s.t}</h3>
              <p className="lead mt-4">{s.d}</p>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {s.inc.map(x => <li key={x} className="flex items-start gap-3 text-[15px] font-medium"><span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf/15"><span className="h-2 w-2 rounded-full bg-leaf" /></span>{x}</li>)}
              </ul>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href={s.k === 'Government' || s.k === 'Industrial' ? '/government/#proposal' : `/contact/?segment=${s.k}`} className="btn-blue">{s.k === 'Government' || s.k === 'Industrial' ? 'Request a proposal' : `Get a ${s.k.toLowerCase()} quote`}</Link>
                <Link href="/projects/" className="btn-ghost">See projects</Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Process */
function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const width = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const steps = [
    { I: Ruler, t: 'Survey', d: 'Engineers assess every site, load and structure.' },
    { I: ClipboardCheck, t: 'Design & BoQ', d: 'Drawings, a bill of quantities and a proposal to your spec.' },
    { I: Truck, t: 'Supply', d: 'Genuine equipment from our Abuja stock, delivered to each site.' },
    { I: Wrench, t: 'Install', d: 'Installation, testing and commissioning, with progress reports.' },
    { I: Headset, t: 'Maintain', d: 'Training, handover and maintenance agreements.' },
  ];
  return (
    <section className="wrap py-20 lg:py-28">
      <SectionHead kicker="How it works" title="From site survey to a commissioned asset." center />
      <div ref={ref} className="relative">
        <div className="absolute left-[10%] right-[10%] top-8 hidden h-[3px] rounded bg-line lg:block">
          <motion.div style={{ width }} className="h-full rounded bg-flare" />
        </div>
        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ I, t, d }, n) => (
            <Reveal key={t} delay={n * 0.08}>
              <li className="relative flex flex-col items-center text-center">
                <span className="relative z-10 grid h-16 w-16 place-items-center rounded-2xl border border-line bg-white text-tico shadow-plate"><I size={26} /></span>
                <h3 className="h3 mt-5">{t}</h3>
                <p className="mt-2 max-w-[22ch] text-[15px] text-ink/65">{d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Projects */
function Projects() {
  const { data } = useAsync(() => api.projects.list(), []);
  const items = (data ?? []).slice(0, 3);
  return (
    <section className="bg-tico-mist py-20 lg:py-28">
      <div className="wrap">
        <SectionHead kicker="Projects" title="Work with our name on it." action={<Link href="/projects/" className="btn-ghost">All projects <ArrowRight size={18} /></Link>} />
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((p, n) => (
            <Reveal key={p.id} delay={n * 0.08}>
              <Link href={`/projects/#${p.id}`} className="group block overflow-hidden rounded-[24px] bg-white shadow-plate">
                <div className="relative aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-110" />
                  <span className="chip absolute left-4 top-4">{p.segment}</span>
                </div>
                <div className="p-6">
                  <p className="text-[13px] font-semibold text-tico">{p.location}</p>
                  <h3 className="h3 mt-1 !text-lg">{p.title}</h3>
                  <p className="mt-2 font-mono text-[13px] text-ink/55">{p.capacity}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Why */
function Why() {
  const items = [
    { I: PackageCheck, t: 'Genuine equipment', d: 'As a SolarPro Partner Distributor we sell through the authorised channel, with manufacturer warranty intact.' },
    { I: Ruler, t: 'Engineered to specification', d: 'Designs and bills of quantities built around the tender specification and real site loads.' },
    { I: Wrench, t: 'Installed properly', d: 'Correct cable sizes, protection and labelling, commissioned and tested before handover.' },
    { I: Headset, t: 'Support that answers', d: 'After-sales service and maintenance from the same team that installed your system.' },
  ];
  return (
    <section className="wrap py-20 lg:py-28">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-28 lg:self-start"><SectionHead kicker="Why Tico Energy" title="Excellence, integrity and customers who come back." lead="Incorporated in Abuja in 2020, we deliver public and private projects with the documentation, reporting and after-sales support large clients expect." /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map(({ I, t, d }, n) => (
            <Reveal key={t} delay={n * 0.07}>
              <div className="card h-full p-7 transition hover:-translate-y-1">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-flare-soft text-flare"><I size={22} /></span>
                <h3 className="h3 mt-5">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Testimonials (only real ones, added by the owner) */
function Testimonials() {
  const { data } = useAsync(() => api.testimonials.list(), []);
  const [i, setI] = useState(0);
  if (!data?.length) return null;
  const t = data[i % data.length];
  return (
    <section className="bg-tico py-20 text-white lg:py-28">
      <div className="wrap max-w-4xl text-center">
        <QuoteIcon className="mx-auto text-flare" size={40} />
        <AnimatePresence mode="wait">
          <motion.blockquote key={t.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} className="mt-8">
            <p className="display text-[clamp(1.6rem,3.4vw,2.6rem)] !font-bold">{t.quote}</p>
            <footer className="mt-8 text-white/75"><span className="font-semibold text-white">{t.name}</span> · {t.location}</footer>
          </motion.blockquote>
        </AnimatePresence>
        {data.length > 1 && (
          <div className="mt-10 flex justify-center gap-2">
            {data.map((x, n) => <button key={x.id} onClick={() => setI(n)} aria-label={`Testimonial ${n + 1}`} className={`h-2.5 rounded-full transition-all ${n === i % data.length ? 'w-8 bg-flare' : 'w-2.5 bg-white/40'}`} />)}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- FAQ */
function FaqBand() {
  return (
    <section className="wrap grid gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
      <div className="lg:sticky lg:top-28 lg:self-start"><SectionHead kicker="Questions" title="Answers before you ask." lead="Anything else? Call or WhatsApp us — a person answers." /></div>
      <Reveal><Faq /></Reveal>
    </section>
  );
}

/* ---------------------------------------------------------------- Closing */
function Closing() {
  const s = useSettings();
  return (
    <section className="relative overflow-hidden bg-flare text-white">
      <svg className="absolute -right-20 top-1/2 h-[560px] w-[560px] -translate-y-1/2 opacity-20" viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="18" fill="#fff" />
        {Array.from({ length: 16 }).map((_, i) => <rect key={i} x="49" y="8" width="2" height="16" rx="1" fill="#fff" transform={`rotate(${i * 22.5} 50 50)`} />)}
      </svg>
      <div className="wrap relative py-20 lg:py-24">
        <h2 className="display max-w-3xl text-[clamp(2.2rem,5vw,4rem)]">Have a tender or a large project? We’ll engineer it, deliver it and stand behind it.</h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/government/#proposal" className="btn bg-ink text-white hover:bg-tico-night">Request a proposal <ArrowRight size={18} /></Link>
          <a href={waLink(s.whatsapp, 'Hello Tico Energy, I would like a solar quote.')} target="_blank" rel="noreferrer" className="btn bg-white text-ink hover:bg-paper"><MessageCircle size={18} />WhatsApp {s.phone}</a>
        </div>
      </div>
    </section>
  );
}
