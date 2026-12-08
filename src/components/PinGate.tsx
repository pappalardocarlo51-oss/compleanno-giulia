import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Delete } from 'lucide-react';
import { APP_CONFIG } from '../config';

interface PinGateProps {
  onUnlock: () => void;
}

export function PinGate({ onUnlock }: PinGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const handleDigit = (digit: string) => {
    if (unlocking || pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    setError(false);

    if (next.length === 6) {
      if (next === APP_CONFIG.GATE_PIN) {
        setUnlocking(true);
        confetti({
          particleCount: 95,
          spread: 78,
          origin: { y: 0.55 },
          colors: ['#F9C6C6', '#E25555', '#FADADD', '#8B6E6E', '#FFF0F3'],
        });
        setTimeout(() => {
          onUnlock();
        }, 550);
      } else {
        setError(true);
        setTimeout(() => {
          setPin('');
          setError(false);
        }, 550);
      }
    }
  };

  const handleBackspace = () => {
    if (unlocking) return;
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      if (e.key === 'Backspace') handleBackspace();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const waLink = `https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(
    APP_CONFIG.WHATSAPP_FORGOT_TEXT
  )}`;

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div
      className={`min-h-svh w-full flex flex-col items-center justify-center px-6 py-8 relative z-10 transition-all duration-500 ${
        unlocking ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
    >
      <div className="w-full max-w-[320px] flex flex-col items-center text-center">
        <h1 className="font-heading text-3xl font-bold text-[#8B6E6E] tracking-tight">
          Inserisci il Codice
        </h1>
        <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#F9C6C6] to-transparent my-3" />

        {/* PIN Dots */}
        <div
          className={`flex items-center justify-center gap-3.5 my-4 ${
            error ? 'animate-shake' : ''
          }`}
        >
          {Array.from({ length: 6 }).map((_, i) => {
            const filled = i < pin.length;
            return (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                  error
                    ? 'bg-[#E25555] border-[#E25555] scale-110'
                    : filled
                    ? 'bg-[#8B6E6E] border-[#8B6E6E] scale-115 shadow-sm'
                    : 'bg-[#FFFDF9] border-[#C9A0A0]/70'
                }`}
              />
            );
          })}
        </div>

        <div className="h-5 mb-3">
          {error && (
            <p className="text-xs font-semibold text-[#E25555]">
              Sbagliato! Davvero non te lo ricordi? 👀
            </p>
          )}
        </div>

        {/* Clean Smartphone Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3.5 w-full max-w-[258px] mb-7">
          {keys.map((key, idx) => {
            if (key === '') {
              return <div key={`empty-${idx}`} className="h-15" />;
            }
            if (key === 'del') {
              return (
                <button
                  key="del"
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Cancella"
                  className="h-15 rounded-full flex items-center justify-center text-[#8B6E6E] active:scale-90 active:bg-[#FADADD]/50 transition-all cursor-pointer"
                >
                  <Delete className="w-5 h-5" />
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleDigit(key)}
                className="h-15 w-full rounded-full bg-[#FFFDF9]/90 border border-[#F9C6C6]/70 text-[#8B6E6E] font-heading text-xl font-semibold shadow-[0_4px_14px_rgba(249,198,198,0.28)] active:scale-92 active:bg-[#FFF0F3] transition-all cursor-pointer select-none"
              >
                {key}
              </button>
            );
          })}
        </div>

        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[#C9A0A0] hover:text-[#8B6E6E] underline underline-offset-4 decoration-[#F9C6C6] transition-colors animate-hint-pulse"
        >
          Osi non sapere la password?
        </a>
      </div>
    </div>
  );
}
