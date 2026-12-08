import { useState } from 'react';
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
    <div className="min-h-svh w-full bg-[#FDF5F6] text-[#3A282A] relative overflow-x-hidden">
      <AmbientParticles />

      {!unlocked ? (
        <PinGate onUnlock={handleUnlock} />
      ) : (
        <div className="relative z-10 max-w-[440px] mx-auto px-5 pb-12 animate-reveal">
          {/* Editorial Header */}
          <header className="pt-8 pb-3 text-center">
            <p className="font-heading italic text-base text-[#7C5A5E]">
              04 febbraio 2011
            </p>
            <h1 className="font-heading text-[2.5rem] leading-[1.05] text-[#3A282A] tracking-tight mt-0.5">
              Buon Compleanno!
            </h1>
            <div className="w-12 h-[1.5px] bg-[#C84B55]/50 mx-auto mt-3" />
          </header>

          {/* Centerpiece: Tactile Polaroid Stack */}
          <div className="my-3">
            <PhotoStack />
          </div>

          {/* Ledger-style Live Counter */}
          <div className="my-5">
            <ForHowLong />
          </div>

          {/* Editorial Underline Tab Bar */}
          <nav
            aria-label="Sezioni"
            className="flex border-b border-[#F6DCE0] mb-5 sticky top-0 z-30 bg-[#FDF5F6]/92 backdrop-blur-md pt-2"
          >
            <button
              type="button"
              onClick={() => setSection('cinema')}
              className={`flex-1 pb-2.5 text-sm font-semibold transition-colors relative cursor-pointer ${
                section === 'cinema' ? 'text-[#3A282A]' : 'text-[#7C5A5E]/65'
              }`}
            >
              Film
              {section === 'cinema' && (
                <span className="absolute bottom-0 inset-x-6 h-[2px] bg-[#C84B55] rounded-full" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSection('letter')}
              className={`flex-1 pb-2.5 text-sm font-semibold transition-colors relative cursor-pointer ${
                section === 'letter' ? 'text-[#3A282A]' : 'text-[#7C5A5E]/65'
              }`}
            >
              Lettera
              {section === 'letter' && (
                <span className="absolute bottom-0 inset-x-6 h-[2px] bg-[#C84B55] rounded-full" />
              )}
            </button>
          </nav>

          <main key={section} className="animate-reveal">
            {section === 'cinema' && <CinemaSection />}
            {section === 'letter' && <LetterSection />}
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
