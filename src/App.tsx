import { useState } from 'react';
import { Clapperboard, Mail } from 'lucide-react';
import { AmbientParticles } from './components/AmbientParticles';
import { CinemaSection } from './components/CinemaSection';
import { ForHowLong } from './components/ForHowLong';
import { LetterSection } from './components/LetterSection';
import { PhotoStack } from './components/PhotoStack';
import { PinGate } from './components/PinGate';

const UNLOCK_SESSION_KEY = 'giulia_birthday_unlocked';

type MainSection = 'cinema' | 'letter';

export function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(UNLOCK_SESSION_KEY) === 'true';
  });
  const [section, setSection] = useState<MainSection>('cinema');

  const handleUnlock = () => {
    sessionStorage.setItem(UNLOCK_SESSION_KEY, 'true');
    setUnlocked(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-svh w-full bg-[#FCF8F9] text-[#3E2E30] relative overflow-x-hidden">
      <div
        className="fixed -top-24 -left-24 w-72 h-72 rounded-full bg-[#FADADD]/55 blur-3xl pointer-events-none z-0"
        aria-hidden="true"
      />
      <div
        className="fixed top-1/3 -right-24 w-64 h-64 rounded-full bg-[#F9C6C6]/35 blur-3xl pointer-events-none z-0"
        aria-hidden="true"
      />

      <AmbientParticles />

      {!unlocked ? (
        <PinGate onUnlock={handleUnlock} />
      ) : (
        <div className="relative z-10 max-w-[440px] mx-auto px-4 pb-10 animate-fade-in-up">
          <header className="pt-8 pb-4 text-center">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A0A0] font-bold mb-1">
              04 Febbraio 2011
            </p>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[#8B6E6E]">
              Buon Compleanno!
            </h1>
            <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-[#F9C6C6] to-transparent mx-auto mt-2.5" />
          </header>

          <PhotoStack />

          <div className="my-5">
            <ForHowLong />
          </div>

          <nav
            aria-label="Sezioni"
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#F9C6C6]/70 shadow-[0_6px_20px_rgba(139,110,110,0.08)] mb-5 sticky top-3 z-30"
          >
            <button
              type="button"
              onClick={() => setSection('cinema')}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                section === 'cinema'
                  ? 'bg-[#8B6E6E] text-white shadow-sm'
                  : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
              }`}
            >
              <Clapperboard className="w-3.5 h-3.5" />
              Film
            </button>

            <button
              type="button"
              onClick={() => setSection('letter')}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                section === 'letter'
                  ? 'bg-[#8B6E6E] text-white shadow-sm'
                  : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Lettera
            </button>
          </nav>

          <main key={section} className="animate-fade-in-up">
            {section === 'cinema' && <CinemaSection />}
            {section === 'letter' && <LetterSection />}
          </main>

          <footer className="pt-8 pb-2 text-center">
            <p className="text-[11px] tracking-wider text-[#C9A0A0]/80">
              Fatto da Carlo per Giulia · 2026
            </p>
          </footer>
        </div>
      )}
    </div>
  );
}

export default App;
