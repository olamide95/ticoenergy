'use client';
import Link from 'next/link';
import { ShieldCheck, Award, HeartHandshake, Leaf } from 'lucide-react';
import { Reveal, SectionHead } from '@/components/Reveal';
import { useSettings } from '@/lib/hooks';

export default function AboutPage() {
  const s = useSettings();
  return (
    <>
      <section className="relative overflow-hidden bg-tico text-white">
        <div className="wrap grid items-end gap-10 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-24">
          <div>
            <p className="kicker mb-4 !text-flare"><span className="h-2 w-2 rounded-full bg-flare" />About Tico Energy</p>
            <h1 className="display text-[clamp(2.4rem,5.4vw,4.4rem)]">Your trusted energy partner.</h1>
            <p className="lead mt-6 !text-white/75">Tico Energy Limited is a Nigerian renewable energy company delivering reliable, innovative and sustainable energy solutions for government, institutional, industrial, commercial and residential clients.</p>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/15">
            {[['Incorporated', '18 Nov 2020'], ['Registration', 'RC 1735702'], ['Head office', 'CBD, Abuja'], ['Partnership', 'SolarPro Partner Distributor']].map(([k, v]) => (
              <div key={k} className="bg-tico p-5"><dt className="text-[13px] text-white/60">{k}</dt><dd className="mt-1 text-lg font-bold" style={{ fontStretch: '110%' }}>{v}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <Reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/warehouse-floor.jpg" alt="Solis inverters and SolarPro batteries in stock" className="aspect-[4/3] w-full rounded-[28px] object-cover shadow-lift" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="h2">Supply, installation and maintenance — under one roof.</h2>
          <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-ink/75">
            <p>We specialise in the supply, installation and maintenance of high-quality solar power systems, inverters, batteries and related energy products, and take on government contracts and large-scale projects across Nigeria.</p>
            <p>As a Partner Distributor of SolarPro, we provide genuine SolarPro products backed by professional technical support, quality installation and dependable after-sales service.</p>
            <p>Our partnership reflects a commitment to clean energy that reduces electricity costs, improves energy independence and supports environmental sustainability.</p>
          </div>
        </Reveal>
      </section>

      <section className="bg-tico-mist py-20 lg:py-28">
        <div className="wrap">
          <SectionHead kicker="What drives us" title="Excellence, integrity and customer satisfaction." center />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { I: Award, t: 'Excellence', d: 'Installations engineered and finished to a standard we would put in our own homes.' },
              { I: ShieldCheck, t: 'Integrity', d: 'Genuine products, honest sizing and clear quotations.' },
              { I: HeartHandshake, t: 'Customer satisfaction', d: 'Support that continues long after the handover.' },
              { I: Leaf, t: 'Sustainability', d: 'Cleaner power that cuts diesel use and generator noise.' },
            ].map(({ I, t, d }, n) => (
              <Reveal key={t} delay={n * 0.07}><div className="card h-full p-7"><I className="text-flare" size={28} /><h3 className="h3 mt-5">{t}</h3><p className="mt-2 text-[15px] text-ink/65">{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-20 text-center">
        <h2 className="h2 mx-auto max-w-3xl">Visit us at the Nigeria Reinsurance Building, Central Business District, Abuja.</h2>
        <p className="lead mx-auto mt-4">{s.address}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/contact/" className="btn-primary">Contact us</Link>
          <a className="btn-ghost" href="https://maps.google.com/?q=Nigeria+Reinsurance+Building+Herbert+Macaulay+Way+Abuja" target="_blank" rel="noreferrer">Open in Maps</a>
        </div>
      </section>
    </>
  );
}
