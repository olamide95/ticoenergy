'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { ReactNode } from 'react';

export function Reveal({ children, delay = 0, y = 28, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ kicker, title, lead, light, center, action }: { kicker?: string; title: ReactNode; lead?: ReactNode; light?: boolean; center?: boolean; action?: ReactNode }) {
  return (
    <div className={`mb-10 flex flex-col gap-6 md:mb-14 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <Reveal className={center ? 'max-w-3xl' : 'max-w-2xl'}>
        {kicker && <p className={`kicker mb-4 ${light ? '!text-flare' : ''}`}><span className="h-2 w-2 rounded-full bg-flare" />{kicker}</p>}
        <h2 className={`h2 ${light ? 'text-white' : ''}`}>{title}</h2>
        {lead && <p className={`lead mt-5 ${light ? '!text-white/70' : ''} ${center ? 'mx-auto' : ''}`}>{lead}</p>}
      </Reveal>
      {action && <Reveal delay={0.1}>{action}</Reveal>}
    </div>
  );
}
