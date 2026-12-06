import { useState } from 'react';
import confetti from 'canvas-confetti';
import { HelpCircle, RotateCcw } from 'lucide-react';

interface Question {
  prompt: string;
  options: string[];
  correctIndex: number;
  feedbackRight: string;
  feedbackWrong: string;
}

const QUESTIONS: Question[] = [
  {
    prompt: 'Quando ci siamo conosciuti io e te?',
    options: ['16 settembre 2021', '4 febbraio 2011', '1 aprile 2022', 'Non me lo ricordo già più'],
    correctIndex: 0,
    feedbackRight: 'Brava! Almeno la password l’hai imparata 🎉',
    feedbackWrong: 'Seriamente?! Era letteralmente il PIN per entrare qui sopra 😂',
  },
  {
    prompt: 'Quale di queste serie è un capolavoro assoluto della lista?',
    options: ['Breaking Bad', 'Un documentario sui sassi', 'Telegiornale delle 20', 'Nessuna'],
    correctIndex: 0,
    feedbackRight: 'Esatto! "Say my name." 🧪',
    feedbackWrong: 'Ma come?! Ripassa subito la sezione Cinema qui sopra!',
  },
  {
    prompt: 'Chi ha sempre ragione nelle nostre discussioni?',
    options: ['Ovviamente Carlo', 'Giulia (solo oggi perché è il suo compleanno)', 'Nessuno dei due', 'Il gatto'],
    correctIndex: 1,
    feedbackRight: 'Solo per oggi te la concedo, goditela! 👑',
    feedbackWrong: 'Dai, oggi è il tuo compleanno, potevi prenderti la ragione gratis!',
  },
];

export function QuizWidget() {
  const [step, setStep] = useState<'intro' | 'playing' | 'done'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const currentQ = QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#F9C6C6', '#E25555', '#FADADD', '#8B6E6E'],
      });
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUESTIONS.length) {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
    } else {
      setStep('done');
    }
  };

  const reset = () => {
    setStep('playing');
    setCurrentIdx(0);
    setSelected(null);
    setScore(0);
  };

  return (
    <section className="paper-sheet-clean p-5 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase mb-2.5">
        <HelpCircle className="w-3.5 h-3.5 text-[#E25555]" />
        Mini Quiz
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E] mb-1">
        Quanto ci conosci?
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mx-auto mb-3" />

      {step === 'intro' && (
        <div>
          <p className="text-xs text-[#5A3E3E]/85 mb-4">
            {QUESTIONS.length} domande facilissime su di noi e sui nostri film. Vietato sbagliare!
          </p>
          <button
            type="button"
            onClick={() => setStep('playing')}
            className="w-full py-2.5 rounded-2xl bg-[#8B6E6E] text-white text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            Inizia il Quiz
          </button>
        </div>
      )}

      {step === 'playing' && (
        <div className="text-left">
          <div className="flex items-center justify-between text-[11px] text-[#C9A0A0] font-bold mb-2">
            <span>
              Domanda {currentIdx + 1} / {QUESTIONS.length}
            </span>
            <span>Punti: {score}</span>
          </div>
          <div className="w-full h-1.5 bg-[#FFF0F3] rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-[#F9C6C6] to-[#E25555] transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <h3 className="font-heading text-base font-bold text-[#8B6E6E] mb-3">
            {currentQ.prompt}
          </h3>

          <div className="space-y-2 mb-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selected === idx;
              const isCorrect = idx === currentQ.correctIndex;
              let btnStyle =
                'bg-[#FCF8F9] border-[#8B6E6E]/15 text-[#5A3E3E] hover:bg-[#FFF0F3]';
              if (selected !== null) {
                if (isCorrect) {
                  btnStyle = 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534] font-bold';
                } else if (isSelected) {
                  btnStyle = 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]';
                } else {
                  btnStyle = 'bg-[#FCF8F9] border-[#8B6E6E]/10 text-[#C9A0A0] opacity-70';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all flex items-center gap-2.5 cursor-pointer ${btnStyle}`}
                >
                  <span className="w-5 h-5 rounded-full bg-white/80 border border-current/20 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="space-y-3">
              <p className="text-xs italic text-[#8B6E6E] bg-[#FFF0F3] p-2.5 rounded-xl border border-[#F9C6C6]">
                {selected === currentQ.correctIndex
                  ? currentQ.feedbackRight
                  : currentQ.feedbackWrong}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-2.5 rounded-2xl bg-[#8B6E6E] text-white text-xs font-bold cursor-pointer"
              >
                {currentIdx + 1 < QUESTIONS.length ? 'Prossima domanda →' : 'Vedi risultato'}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'done' && (
        <div className="space-y-3">
          <div className="w-20 h-20 rounded-full mx-auto bg-[#FFF0F3] border-4 border-[#F9C6C6] flex flex-col items-center justify-center">
            <span className="font-heading text-2xl font-bold text-[#8B6E6E]">
              {score}/{QUESTIONS.length}
            </span>
          </div>
          <p className="text-xs text-[#5A3E3E] leading-relaxed">
            {score === QUESTIONS.length
              ? 'Percorso netto! Ti meriti davvero una fetta di torta in più oggi 🎂'
              : 'Poteva andare meglio, ma visto che è il tuo compleanno ti promuovo lo stesso.'}
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FCF8F9] border border-[#F9C6C6] text-xs font-semibold text-[#8B6E6E] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Riprova
          </button>
        </div>
      )}
    </section>
  );
}
