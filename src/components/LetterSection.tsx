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
          className="rounded-xl border-2 border-dashed border-[#7C5A5E]/35 bg-[#FFFDF9] p-8 text-center cursor-grab active:cursor-grabbing select-none touch-pan-y transition-all duration-200 ease-out shadow-[0_6px_22px_rgba(124,90,94,0.07)]"
        >
          <div className="text-3xl mb-2">✉️</div>
          <h3 className="font-heading text-2xl text-[#3A282A] mb-1">
            C’è una lettera per te
          </h3>
          <p className="text-xs text-[#7C5A5E] mb-5">
            Trascina verso destra per aprirla
          </p>

          <div className="w-full max-w-[210px] mx-auto h-1.5 rounded-full bg-[#F6DCE0] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C84B55] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setTorn(true)}
            className="mt-4 text-[11px] text-[#7C5A5E]/80 underline underline-offset-4 cursor-pointer"
          >
            (oppure tocca qui se sei pigra)
          </button>
        </div>
      ) : (
        <article className="paper-sheet pl-12 pr-6 py-8 animate-reveal">
          <h2 className="font-heading text-3xl text-[#3A282A]">Cara Giulia,</h2>
          <div className="w-12 h-[1.5px] bg-[#C84B55]/50 mt-2 mb-5" />

          <div className="space-y-4 text-[0.94rem] leading-[1.8] text-[#3A282A]/90">
            <p>
              [Segnaposto dedica] Buon compleanno! Qui inseriremo il messaggio vero e proprio
              che ti scriverò con calma, tra una presa in giro e un ricordo serio dal 2021 ad oggi.
            </p>
            <p>
              Nel frattempo goditi questo mini-sito tutto per te, proponi nuovi film e serie TV
              nella lista e ricorda che oggi (e solo oggi) hai il permesso ufficiale di comandare.
            </p>
          </div>

          <div className="border-t border-[#F6DCE0] my-6" />

          <p className="font-heading italic text-xl text-[#7C5A5E] text-center leading-snug max-w-[28ch] mx-auto">
            “Che questo nuovo anno ti porti meno ritardi e molti più film belli insieme.”
          </p>

          <div className="mt-6 text-right">
            <p className="font-heading italic text-base text-[#7C5A5E]">Con affetto,</p>
            <p className="font-heading text-2xl text-[#3A282A]">Carlo</p>
          </div>
        </article>
      )}
    </section>
  );
}
