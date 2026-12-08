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
          particleCount: 85,
          spread: 72,
          origin: { y: 0.55 },
          colors: ['#C84B55', '#F6DCE0', '#7C5A5E', '#FFFDF9'],
        });
        setTimeout(() => {
          onUnlock();
        }, 520);
      } else {
        setError(true);
        setTimeout(() => {
          setPin('');
          setError(false);
        }, 520);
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
      className={`min-h-svh w-full flex flex-col items-center justify-center px-6 py-8 relative z-10 transition-all duration-400 ${
        unlocking ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
    >
      <div className="w-full max-w-[300px] flex flex-col items-center text-center">
        <h1 className="font-heading text-4xl text-[#3A282A] tracking-tight">
          Inserisci il codice
        </h1>
        <div className="w-10 h-[1.5px] bg-[#C84B55]/45 my-3" />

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
                className={`w-3 h-3 rounded-full border transition-all duration-200 ${
                  error
                    ? 'bg-[#C84B55] border-[#C84B55] scale-110'
                    : filled
                    ? 'bg-[#3A282A] border-[#3A282A] scale-115'
                    : 'bg-transparent border-[#7C5A5E]/45'
                }`}
              />
            );
          })}
        </div>

        <div className="h-5 mb-3">
          {error && (
            <p className="text-xs font-medium text-[#C84B55]">
              Sbagliato! Davvero non te lo ricordi?
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3.5 w-full max-w-[252px] mb-8">
          {keys.map((key, idx) => {
            if (key === '') {
              return <div key={`empty-${idx}`} className="h-[60px]" />;
            }
            if (key === 'del') {
              return (
                <button
                  key="del"
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Cancella"
                  className="h-[60px] rounded-full flex items-center justify-center text-[#7C5A5E] active:scale-90 active:bg-[#F6DCE0]/60 transition-all cursor-pointer"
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
                className="h-[60px] w-full rounded-full bg-[#FFFDF9] border border-[#F6DCE0] text-[#3A282A] font-heading text-2xl shadow-[0_2px_10px_rgba(124,90,94,0.07)] active:scale-92 active:bg-[#F6DCE0]/55 transition-all cursor-pointer select-none"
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
          className="text-xs text-[#7C5A5E] hover:text-[#3A282A] underline underline-offset-4 decoration-[#C84B55]/50 transition-colors"
        >
          Osi non sapere la password?
        </a>
      </div>
    </div>
  );
}
