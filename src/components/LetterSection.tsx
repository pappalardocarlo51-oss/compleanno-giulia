import { useRef, useState } from 'react';

export function LetterSection() {
  const [torn, setTorn] = useState(false);
  const [dragX, setDragX] = useState(0);
  const startXRef = useRef<number | null>(null);

  const progress = Math.min(100, Math.max(0, (dragX / 140) * 100));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (torn) return;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (torn || startXRef.current === null) return;
    const delta = Math.max(0, e.clientX - startXRef.current);
    setDragX(delta);
    if (delta >= 140) {
      setTorn(true);
      startXRef.current = null;
    }
  };

  const onPointerUp = () => {
    if (torn) return;
    startXRef.current = null;
    setDragX(0);
  };

  return (
    <section className="relative min-h-[260px]">
      {!torn ? (
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            transform: `translateX(${dragX * 0.65}px) rotate(${dragX * 0.04}deg)`,
            opacity: Math.max(0.25, 1 - dragX / 220),
          }}
          className="rounded-xl border-2 border-dashed border-[#C9A0A0]/60 bg-gradient-to-br from-[#FFFDF9] to-[#FFF0F3] p-7 text-center cursor-grab active:cursor-grabbing select-none touch-pan-y transition-all duration-200 ease-out shadow-[0_8px_24px_rgba(139,110,110,0.08)]"
        >
          <div className="text-3xl mb-2 animate-bounce">✉️</div>
          <h3 className="font-heading text-lg font-semibold text-[#8B6E6E] mb-1">
            C’è una lettera per te...
          </h3>
          <p className="text-xs text-[#C9A0A0] tracking-wider mb-5">
            Trascina verso destra →
          </p>

          <div className="w-full max-w-[220px] mx-auto h-2 rounded-full bg-[#FFF0F3] border border-[#F9C6C6]/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F9C6C6] to-[#E25555] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setTorn(true)}
            className="mt-4 text-[11px] text-[#C9A0A0]/80 underline underline-offset-4 cursor-pointer"
          >
            (oppure tocca qui se sei pigra)
          </button>
        </div>
      ) : (
        <article className="paper-sheet pl-12 pr-6 py-8 animate-fade-in-up">
          <h2 className="font-heading text-2xl font-semibold text-[#8B6E6E]">
            Cara Giulia,
          </h2>
          <div className="w-16 h-0.5 bg-[#F9C6C6] rounded-full mt-2 mb-5" />

          <div className="space-y-4 text-[0.95rem] leading-[1.85] text-[#5A3E3E]">
            <p>
              [Segnaposto dedica] Buon compleanno! Qui inseriremo il messaggio vero e proprio
              che ti scriverò con calma, tra una presa in giro e un ricordo serio dal 2021 ad oggi.
            </p>
            <p>
              Nel frattempo goditi questo mini-sito tutto per te, proponi nuovi film e serie TV
              nella lista qui sopra e ricorda che oggi (e solo oggi) hai il permesso ufficiale di
              comandare.
            </p>
          </div>

          <div className="border-t border-[#F9C6C6]/60 my-6" />

          <p className="font-heading italic text-lg text-[#8B6E6E] text-center leading-snug max-w-[30ch] mx-auto">
            “Che questo nuovo anno ti porti meno ritardi e molti più film belli insieme.”
          </p>

          <div className="mt-6 text-right">
            <p className="font-heading italic text-base text-[#C9A0A0]">Con affetto,</p>
            <p className="font-heading text-lg font-semibold text-[#8B6E6E]">Carlo</p>
          </div>
        </article>
      )}
    </section>
  );
}
