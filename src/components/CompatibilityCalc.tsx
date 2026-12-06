import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';

const LOADING_STEPS = [
  'Analisi tolleranza ai tuoi ritardi...',
  'Confronto gusti su serie TV e film...',
  'Calcolo livello di pazienza di Carlo...',
  'Elaborazione verdetto finale...',
];

export function CompatibilityCalc() {
  const [nameInput, setNameInput] = useState('Giulia');
  const [loadingStep, setLoadingStep] = useState<number | null>(null);
  const [result, setResult] = useState<{ score: number; message: string } | null>(null);

  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (loadingStep !== null) return;
    setResult(null);
    setLoadingStep(0);

    LOADING_STEPS.forEach((_, idx) => {
      setTimeout(() => {
        if (idx < LOADING_STEPS.length - 1) {
          setLoadingStep(idx + 1);
        } else {
          setLoadingStep(null);
          const clean = nameInput.trim().toLowerCase();
          const score = clean.includes('giulia') ? 99 : 68;
          setResult({
            score,
            message:
              score === 99
                ? '99% — Migliori amici certificati (l’1% mancante è per quando sparisci senza rispondere).'
                : `${score}% — Simpatici, ma Giulia resta imbattibile.`,
          });
        }
      }, (idx + 1) * 650);
    });
  };

  return (
    <section className="paper-sheet-clean p-5 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase mb-2.5">
        <HeartHandshake className="w-3.5 h-3.5 text-[#E25555]" />
        Test Scientifico
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E] mb-1">
        Calcolatore di Amicizia
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mx-auto mb-3" />
      <p className="text-xs text-[#5A3E3E]/85 mb-4">
        Algoritmo avanzatissimo per misurare la nostra compatibilità.
      </p>

      <form onSubmit={calculate} className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#FCF8F9] border border-[#F9C6C6]/70 text-left">
            <span className="block text-[10px] uppercase tracking-wider text-[#C9A0A0] font-bold">
              Io
            </span>
            <span className="font-heading text-sm font-bold text-[#8B6E6E]">Carlo</span>
          </div>

          <div className="p-2.5 rounded-2xl bg-[#FCF8F9] border border-[#F9C6C6]/70 text-left">
            <label
              htmlFor="compat-name"
              className="block text-[10px] uppercase tracking-wider text-[#C9A0A0] font-bold"
            >
              Tu
            </label>
            <input
              id="compat-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full bg-transparent font-heading text-sm font-bold text-[#8B6E6E] focus:outline-none"
            />
          </div>
        </div>

        {loadingStep !== null && (
          <div className="py-3 px-4 rounded-2xl bg-[#FFF0F3] text-xs font-medium text-[#8B6E6E] animate-pulse">
            {LOADING_STEPS[loadingStep]}
          </div>
        )}

        {result && (
          <div className="p-4 rounded-2xl bg-[#FFF0F3] border border-[#F9C6C6] space-y-1">
            <div className="font-heading text-3xl font-bold text-[#E25555]">
              {result.score}%
            </div>
            <p className="text-xs text-[#5A3E3E] leading-relaxed">{result.message}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loadingStep !== null}
          className="w-full py-2.5 rounded-2xl bg-[#8B6E6E] text-white text-xs font-bold shadow-sm active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
        >
          {loadingStep !== null ? 'Calcolo in corso...' : 'Calcola Compatibilità'}
        </button>
      </form>
    </section>
  );
}
