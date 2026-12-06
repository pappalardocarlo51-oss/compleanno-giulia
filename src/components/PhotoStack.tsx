import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Camera } from 'lucide-react';
import { APP_CONFIG } from '../config';

export function PhotoStack() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipping, setFlipping] = useState(false);

  const photos = APP_CONFIG.PHOTOS;
  const current = photos[activeIdx];
  const next = photos[(activeIdx + 1) % photos.length];

  const handleSwap = () => {
    if (flipping) return;
    setFlipping(true);
    confetti({
      particleCount: 18,
      spread: 45,
      startVelocity: 18,
      origin: { y: 0.35 },
      colors: ['#F9C6C6', '#E25555', '#FADADD'],
    });
    setTimeout(() => {
      setActiveIdx((i) => (i + 1) % photos.length);
      setFlipping(false);
    }, 180);
  };

  return (
    <div className="relative flex flex-col items-center py-2">
      <div
        onClick={handleSwap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleSwap();
        }}
        className="relative w-[245px] cursor-pointer select-none group"
      >
        {/* Back Polaroid */}
        <div
          className="absolute inset-0 bg-white rounded-sm p-2.5 pb-10 border border-[#8B6E6E]/10 rotate-[4deg] translate-x-2 translate-y-1 opacity-85 transition-transform duration-300 group-hover:rotate-[6deg]"
          style={{ boxShadow: '0 8px 24px rgba(139, 110, 110, 0.14)' }}
          aria-hidden="true"
        >
          <img
            src={next.url}
            alt=""
            className="w-full aspect-[4/5] object-cover rounded-sm bg-[#FFF0F3]"
          />
        </div>

        {/* Front Polaroid */}
        <div
          className={`relative bg-white rounded-sm p-2.5 pb-10 border border-[#8B6E6E]/12 transition-all duration-300 ${
            flipping
              ? 'scale-95 -rotate-[6deg] opacity-80'
              : 'rotate-[-2deg] group-active:scale-95'
          }`}
          style={{ boxShadow: '0 14px 36px rgba(226, 85, 85, 0.16)' }}
        >
          <img
            src={current.url}
            alt={current.caption}
            className="w-full aspect-[4/5] object-cover rounded-sm bg-[#FFF0F3]"
          />
          <p className="font-heading italic text-sm text-[#8B6E6E] text-center mt-2.5">
            {current.caption}
          </p>

          <span className="absolute top-4 right-4 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-[10px] font-semibold">
            <Camera className="w-2.5 h-2.5" />
            {activeIdx + 1}/{photos.length}
          </span>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-[#C9A0A0] font-medium tracking-wide">
        Tocca la foto per cambiare scatto ✨
      </p>
    </div>
  );
}
