'use client';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '@/lib/hooks';
import { waLink } from '@/lib/format';

export function FloatingWhatsApp() {
  const s = useSettings();
  return (
    <a href={waLink(s.whatsapp, 'Hello Tico Energy, I would like to make an enquiry.')} target="_blank" rel="noreferrer"
      aria-label="Chat with Tico Energy on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-ink shadow-[0_14px_30px_-10px_rgba(0,0,0,.45)] transition hover:scale-105">
      <MessageCircle size={26} />
    </a>
  );
}
