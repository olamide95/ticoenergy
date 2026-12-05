'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Lightbulb, HeartPulse, GraduationCap, Landmark, Droplets, Network, Factory, PackageCheck, Check, Phone, Mail, FileText } from 'lucide-react';
import { RoadScene } from '@/components/RoadScene';
import { Reveal, SectionHead } from '@/components/Reveal';
import { ProposalForm } from '@/components/ProposalForm';
import { useSettings } from '@/lib/hooks';

const SECTORS = [
  { I: Lightbulb, t: 'Street lighting', d: 'Highways, township roads, estates, markets, motor parks and campuses. All-in-one lights with no trenching or grid connection.', k: 'Street lighting' },
  { I: HeartPulse, t: 'Health facilities', d: 'Primary health centres and hospitals: vaccine cold chain, theatres, laboratories and wards that cannot lose power.', k: 'Health facilities' },
  { I: GraduationCap, t: 'Education', d: 'Schools, universities and hostels: classrooms, ICT centres, laboratories and student accommodation.', k: 'Education' },
  { I: Landmark, t: 'Government buildings', d: 'Ministries, secretariats, courts, assemblies, barracks and security posts running on clean, quiet backup.', k: 'Government buildings' },
  { I: Droplets, t: 'Water & boreholes', d: 'Solar-powered boreholes and pumping for communities, institutions and agriculture.', k: 'Water & boreholes' },
  { I: Network, t: 'Mini-grids', d: 'Solar and storage for rural electrification, clusters and communities beyond the grid.', k: 'Mini-grid / rural electrification' },
  { I: Factory, t: 'Industrial storage', d: 'High-voltage BESS from 125 kWh per cabinet for factories, data rooms and plants.', k: 'Industrial storage (BESS)' },
  { I: PackageCheck, t: 'Bulk supply', d: 'Genuine SolarPro and Solis equipment in volume for contractors, integrators and agencies.', k: 'Bulk equipment supply' },
];

const STAGES = [
  { t: 'Survey & feasibility', d: 'Site visits, load assessment, solar resource and structural checks at every location.', out: ['Site survey report', 'Load profile'] },
  { t: 'Engineering & BoQ', d: 'System design to your specification, with drawings and a priced bill of quantities.', out: ['Single-line diagrams', 'Bill of quantities', 'Data sheets'] },
  { t: 'Proposal', d: 'A technical and commercial proposal that answers the tender requirements point by point.', out: ['Technical proposal', 'Financial proposal', 'Delivery schedule'] },
  { t: 'Supply & logistics', d: 'Equipment from our Abuja stock and SolarPro channel, delivered to each site.', out: ['Delivery notes', 'Warranty documents'] },
  { t: 'Installation & commissioning', d: 'Installation teams per site, testing, commissioning and progress reporting to the client.', out: ['Commissioning reports', 'As-built drawings', 'Progress reports'] },
  { t: 'Handover & maintenance', d: 'Training for facility staff and operation and maintenance agreements that keep assets working.', out: ['O&M manual', 'Training', 'Maintenance agreement'] },
];

const PROCUREMENT = [
  'Technical and financial proposals in your tender format',
  'Detailed bill of quantities and specification compliance sheet',
  'Manufacturer data sheets and warranty terms for every component',
  'SolarPro Partner Distributor authorisation',
  'Company registration documents (RC 1735702) and other documents your tender requires, on request',
  'Project schedule, named project lead and progress reporting',
  'Commissioning reports and as-built documentation at handover',
  'Operation and maintenance agreement after commissioning',
];

export default function GovernmentPage() {
  const s = useSettings();
  const [type, setType] = useState<string | undefined>();
  const pick = (k: string) => { setType(k); document.getElementById('proposal')?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-tico-night text-white">
        <div className="wrap grid items-center gap-10 py-16 lg:grid-cols-[1fr_1.05fr] lg:py-24">
          <div>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chip mb-6 !border-white/15 !bg-white/10 !text-white">
              <span className="h-2 w-2 rounded-full bg-flare" />Government & large-scale projects
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="display text-[clamp(2.4rem,5.2vw,4.4rem)]">
              Solar infrastructure, delivered to contract.
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="lead mt-6 !text-white/75">
              We design, supply, install and maintain solar and storage projects for ministries, agencies, state and local governments, development partners and large organisations — from hundreds of street lights to megawatt-hour storage.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mt-9 flex flex-wrap gap-3">
              <a href="#proposal" className="btn-primary">Request a proposal <ArrowRight size={18} /></a>
              <Link href="/projects/" className="btn border border-white/25 text-white hover:bg-white/10">See our projects</Link>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2 }}
            className="overflow-hidden rounded-[28px] ring-1 ring-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,.7)]">
            <RoadScene />
            <dl className="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
              {[['Head office', 'CBD, Abuja'], ['Registration', 'RC 1735702'], ['Partnership', 'SolarPro'], ['Coverage', 'Nationwide']].map(([k, v]) => (
                <div key={k} className="bg-tico-night px-4 py-3"><dt className="text-[12px] text-white/50">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
              ))}
            </dl>
          </motion.div>
        </div>
      </section>

      {/* Sectors */}
      <section className="wrap py-20 lg:py-28">
        <SectionHead kicker="Where we work" title="Public assets that have to stay on." lead="Pick a sector to start a proposal request for it." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTORS.map(({ I, t, d, k }, i) => (
            <Reveal key={t} delay={(i % 4) * 0.06}>
              <button onClick={() => pick(k)} className="group flex h-full w-full flex-col rounded-[22px] border border-line bg-white p-6 text-left shadow-plate transition hover:-translate-y-1 hover:border-tico/40">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-tico-sky text-tico transition group-hover:bg-tico group-hover:text-white"><I size={22} /></span>
                <h3 className="h3 mt-5">{t}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{d}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-tico">Request a proposal <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Delivery model */}
      <section className="bg-tico-mist py-20 lg:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead kicker="How we deliver" title="One contractor from survey to maintenance." lead="Every stage ends with documents your team can file, audit and act on." />
          </div>
          <ol className="relative space-y-4 before:absolute before:bottom-6 before:left-[23px] before:top-6 before:w-[2px] before:bg-tico/15">
            {STAGES.map((st, i) => (
              <Reveal key={st.t} delay={i * 0.05}>
                <li className="relative flex gap-5">
                  <span className="num relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-tico bg-white font-mono font-semibold text-tico">{i + 1}</span>
                  <div className="card flex-1 p-6">
                    <h3 className="h3">{st.t}</h3>
                    <p className="mt-2 text-[15px] text-ink/70">{st.d}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {st.out.map(o => <span key={o} className="inline-flex items-center gap-1.5 rounded-lg bg-tico-mist px-2.5 py-1 text-[13px] font-medium text-tico-deep"><FileText size={13} />{o}</span>)}
                    </div>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Equipment at scale */}
      <section className="wrap py-20 lg:py-28">
        <SectionHead kicker="Equipment at scale" title="Stocked in Abuja, specified for public projects." action={<Link href="/shop/" className="btn-ghost">Full catalogue <ArrowRight size={18} /></Link>} />
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { img: '/img/streetlight-allinone.jpg', t: 'All-in-one solar street lights', d: '150 W and 200 W heads with integrated panel, lithium battery and dusk-to-dawn control. Supplied with brackets.', href: '/shop/?c=streetlights' },
            { img: '/img/bess-125kwh.jpg', t: '125 kWh all-in-one BESS', d: 'High-voltage cabinet storage with fire suppression and C4 anti-corrosion, modular for larger sites.', href: '/shop/item/?slug=hailei-solarpro-125kwh-bess', contain: true },
            { img: '/img/solis-inverter-stock.jpg', t: 'Solis inverters', d: 'Off-grid and three-phase hybrid inverters held in stock for multi-site rollouts.', href: '/shop/?c=inverters' },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 0.07}>
              <Link href={x.href} className="group block overflow-hidden rounded-[24px] border border-line bg-white shadow-plate">
                <div className="aspect-[4/3] overflow-hidden bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.img} alt="" loading="lazy" className={`h-full w-full transition duration-[1.2s] group-hover:scale-105 ${x.contain ? 'object-contain p-4' : 'object-cover'}`} />
                </div>
                <div className="p-6">
                  <h3 className="h3">{x.t}</h3>
                  <p className="mt-2 text-[15px] text-ink/65">{x.d}</p>
                  <p className="mt-4 text-sm font-semibold text-flare">Volume pricing on request</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Procurement checklist */}
      <section className="bg-tico py-20 text-white lg:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-2">
          <div className="lg:sticky lg:top-28 lg:self-start"><SectionHead light kicker="For procurement teams" title="Everything your evaluation committee will ask for." lead="We prepare submissions to the format and requirements in your tender documents." /></div>
          <ul className="grid gap-3">
            {PROCUREMENT.map((p, i) => (
              <Reveal key={p} delay={i * 0.04}>
                <li className="flex items-start gap-3 rounded-2xl bg-white/[0.07] p-4 text-[15px]">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-flare"><Check size={14} /></span>{p}
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Proposal form */}
      <section id="proposal" className="wrap grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
        <div>
          <p className="kicker mb-4"><span className="h-2 w-2 rounded-full bg-flare" />Request a proposal</p>
          <h2 className="h2">Tell us about the project.</h2>
          <p className="lead mt-5">Share the scope, locations and any tender reference. Our projects team replies within one working day with next steps, a site survey plan or clarification questions.</p>
          <div className="mt-8 space-y-3">
            <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="card flex items-center gap-4 p-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-tico-sky text-tico"><Phone size={18} /></span><span><span className="block text-[13px] text-ink/55">Projects line</span><span className="num font-semibold">{s.phone}</span></span></a>
            <a href={`mailto:${s.email}`} className="card flex items-center gap-4 p-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-tico-sky text-tico"><Mail size={18} /></span><span><span className="block text-[13px] text-ink/55">Send tender documents to</span><span className="break-all font-semibold">{s.email}</span></span></a>
          </div>
        </div>
        <div className="card overflow-hidden"><ProposalForm initialType={type} /></div>
      </section>
    </>
  );
}
