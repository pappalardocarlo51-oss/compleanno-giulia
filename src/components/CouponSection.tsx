import { Ticket } from 'lucide-react';
import { APP_CONFIG } from '../config';

export function CouponSection() {
  const redeemUrl = `https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Ciao Carlo! Voglio riscattare il mio Buono Compleanno 🎟️'
  )}`;

  return (
    <section className="relative bg-[#FFFDF9] border-2 border-dashed border-[#C84B55]/45 rounded-2xl p-6 text-center shadow-[0_6px_24px_rgba(124,90,94,0.08)]">
      <div className="w-11 h-11 rounded-full bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center mx-auto mb-3">
        <Ticket className="w-5 h-5 text-[#C84B55]" />
      </div>

      <p className="font-heading italic text-sm text-[#7C5A5E]">
        Buono ufficiale · Edizione compleanno
      </p>
      <h2 className="font-heading text-3xl text-[#3A282A] mt-1 mb-2">
        [Titolo del buono]
      </h2>
      <p className="text-xs text-[#7C5A5E] italic max-w-[30ch] mx-auto mb-5">
        [Descrizione da compilare: es. Vale per una cena / aperitivo / giornata a tua scelta]
      </p>

      <div className="border-t border-dashed border-[#F6DCE0] pt-4">
        <a
          href={redeemUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl bg-[#3A282A] text-[#FFFDF9] text-xs font-semibold active:scale-97 transition-transform"
        >
          Riscatta su WhatsApp
        </a>
      </div>
    </section>
  );
}
