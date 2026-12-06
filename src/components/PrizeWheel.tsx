import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Gift } from 'lucide-react';

const PRIZES = [
  { label: 'Ti offro da bere', color: '#FADADD', text: '#5A3E3E' },
  { label: 'Passaggio gratis', color: '#FFF0F3', text: '#8B6E6E' },
  { label: 'Hai ragione 24h', color: '#F9C6C6', text: '#5A3E3E' },
  { label: 'Ritenta 👀', color: '#E5A5A5', text: '#FFFFFF' },
  { label: 'Film a tua scelta', color: '#FADADD', text: '#5A3E3E' },
  { label: 'Caffè pagato', color: '#FFF0F3', text: '#8B6E6E' },
];

export function PrizeWheel() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const sliceAngle = 360 / PRIZES.length;

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);

    const chosenIndex = Math.floor(Math.random() * PRIZES.length);
    const extraSpins = 5 * 360;
    const targetSliceCenter = chosenIndex * sliceAngle + sliceAngle / 2;
    const finalAngle = rotation + extraSpins + (360 - (rotation % 360)) + (360 - targetSliceCenter);

    setRotation(finalAngle);

    setTimeout(() => {
      setSpinning(false);
      setWinner(PRIZES[chosenIndex].label);
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#F9C6C6', '#E25555', '#FADADD', '#8B6E6E'],
      });
    }, 3600);
  };

  return (
    <section className="paper-sheet-clean p-5 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase mb-2.5">
        <Gift className="w-3.5 h-3.5 text-[#E25555]" />
        Ruota della Fortuna
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E] mb-1">
        Il Tuo Buono Compleanno
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mx-auto mb-3" />
      <p className="text-xs text-[#5A3E3E]/85 mb-5">
        Fai girare la ruota e incassa il premio (valido fino a esaurimento pazienza).
      </p>

      {/* Wheel Container */}
      <div className="relative w-64 h-64 mx-auto mb-5">
        {/* Top Pointer */}
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-[#8B6E6E] drop-shadow-sm"
          aria-hidden="true"
        />

        <svg
          viewBox="0 0 200 200"
          className="w-full h-full rounded-full shadow-[0_8px_28px_rgba(139,110,110,0.2)] border-4 border-[#FFFDF9]"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? 'transform 3.5s cubic-bezier(0.15, 0.85, 0.25, 1)'
              : 'none',
          }}
        >
          {PRIZES.map((prize, idx) => {
            const startAngle = idx * sliceAngle - 90;
            const endAngle = startAngle + sliceAngle;
            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;
            const x1 = 100 + 100 * Math.cos(startRad);
            const y1 = 100 + 100 * Math.sin(startRad);
            const x2 = 100 + 100 * Math.cos(endRad);
            const y2 = 100 + 100 * Math.sin(endRad);

            const midAngle = startAngle + sliceAngle / 2;

            return (
              <g key={prize.label}>
                <path
                  d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                  fill={prize.color}
                  stroke="#FFFDF9"
                  strokeWidth="1.5"
                />
                <text
                  x="100"
                  y="100"
                  fill={prize.text}
                  fontSize="7.2"
                  fontWeight="700"
                  textAnchor="end"
                  dominantBaseline="middle"
                  transform={`rotate(${midAngle} 100 100) translate(88, 0)`}
                >
                  {prize.label}
                </text>
              </g>
            );
          })}
          <circle cx="100" cy="100" r="14" fill="#FFFDF9" stroke="#F9C6C6" strokeWidth="3" />
          <circle cx="100" cy="100" r="5" fill="#8B6E6E" />
        </svg>
      </div>

      {winner && (
        <div className="mb-4 p-3 rounded-2xl bg-[#FFF0F3] border border-[#F9C6C6] animate-fade-in-up">
          <p className="text-[11px] uppercase tracking-wider text-[#C9A0A0] font-bold">
            Hai vinto:
          </p>
          <p className="font-heading text-lg font-bold text-[#8B6E6E]">
            🎉 {winner}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={spin}
        disabled={spinning}
        className="w-full py-3 rounded-2xl bg-[#8B6E6E] text-white text-sm font-bold shadow-[0_4px_14px_rgba(139,110,110,0.28)] active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
      >
        {spinning ? 'Gira la ruota...' : winner ? 'Gira di nuovo' : 'Gira la Ruota!'}
      </button>
    </section>
  );
}
