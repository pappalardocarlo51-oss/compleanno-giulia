import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { APP_CONFIG } from '../config';

export function ScratchCard() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const initFoil = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#E5A5A5');
    grad.addColorStop(0.5, '#F9C6C6');
    grad.addColorStop(1, '#D89696');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle decorative pattern
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRATTA QUI CON IL DITO ✨', width / 2, height / 2 - 6);
    ctx.font = '12px Nunito, sans-serif';
    ctx.fillText('(non barare)', width / 2, height / 2 + 16);
    setRevealed(false);
  };

  useEffect(() => {
    initFoil();
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Check rough scratched percentage
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 32) {
      if (pixels[i] === 0) cleared++;
    }
    const totalSampled = pixels.length / 32;
    if (cleared / totalSampled > 0.45 && !revealed) {
      setRevealed(true);
    }
  };

  return (
    <section className="paper-sheet-clean p-5 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase mb-2.5">
        <Sparkles className="w-3.5 h-3.5 text-[#E25555]" />
        Gratta e Vinci
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E] mb-1">
        Ricordo Segreto
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mx-auto mb-3" />
      <p className="text-xs text-[#5A3E3E]/85 mb-4">
        Strofina sullo schermo per sbloccare una foto che forse avrei dovuto tenere nascosta.
      </p>

      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#F9C6C6] shadow-inner bg-[#FFF0F3]">
        <img
          src={APP_CONFIG.SCRATCH_IMAGE_URL}
          alt="Sorpresa nascosta"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
        <canvas
          ref={canvasRef}
          width={360}
          height={270}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs italic text-[#8B6E6E] text-left flex-1">
          {revealed
            ? APP_CONFIG.SCRATCH_IMAGE_CAPTION
            : 'Gratta almeno metà patina per leggere la dedica...'}
        </p>
        <button
          type="button"
          onClick={initFoil}
          aria-label="Ripristina gratta e vinci"
          className="p-2 rounded-xl bg-[#FCF8F9] border border-[#F9C6C6] text-[#8B6E6E] hover:bg-[#FFF0F3] cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}
