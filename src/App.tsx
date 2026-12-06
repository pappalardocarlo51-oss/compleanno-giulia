import { useState } from 'react';
import { AmbientParticles } from './components/AmbientParticles';
import { CinemaSection } from './components/CinemaSection';
import { CompatibilityCalc } from './components/CompatibilityCalc';
import { ForHowLong } from './components/ForHowLong';
import { LetterSection } from './components/LetterSection';
import { MoonPhaseWidget } from './components/MoonPhaseWidget';
import { PinGate } from './components/PinGate';
import { PrizeWheel } from './components/PrizeWheel';
import { QuizWidget } from './components/QuizWidget';
import { ScratchCard } from './components/ScratchCard';
import { APP_CONFIG } from './config';

const UNLOCK_SESSION_KEY = 'giulia_birthday_unlocked';

export function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(UNLOCK_SESSION_KEY) === 'true';
  });

  const handleUnlock = () => {
    sessionStorage.setItem(UNLOCK_SESSION_KEY, 'true');
    setUnlocked(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-svh w-full bg-[#FCF8F9] text-[#3E2E30] relative overflow-x-hidden">
      <AmbientParticles />

      {!unlocked ? (
        <PinGate onUnlock={handleUnlock} />
      ) : (
        <div className="relative z-10 max-w-[440px] mx-auto px-4 pb-12 animate-fade-in-up">
          {/* Header (matching reference site) */}
          <header className="pt-10 pb-6 text-center">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[#8B6E6E]">
              Buon Compleanno Giulia
            </h1>
            <div className="w-24 h-0.5 bg-[#F9C6C6] rounded-full mx-auto my-3" />
            <p className="text-sm tracking-wider text-[#C9A0A0]">
              04 Febbraio 2011 · Edizione Speciale
            </p>
          </header>

          {/* Main Vertical Mobile Flow */}
          <main className="flex flex-col gap-8">
            {/* Tilted Polaroid Card */}
            <aside className="flex justify-center">
              <div
                className="bg-white rounded-sm p-3 pb-11 max-w-[260px] w-full rotate-[-2deg] hover:rotate-0 transition-transform duration-500 border border-[#8B6E6E]/10"
                style={{ boxShadow: '0 8px 30px rgba(249, 198, 198, 0.35)' }}
              >
                <img
                  src={APP_CONFIG.POLAROID_IMAGE_URL}
                  alt="Giulia"
                  className="w-full aspect-[4/5] object-cover rounded-sm bg-[#FFF0F3]"
                />
                <p className="font-heading italic text-sm text-[#8B6E6E] text-center mt-3">
                  {APP_CONFIG.POLAROID_CAPTION}
                </p>
              </div>
            </aside>

            <ForHowLong />

            <CinemaSection />

            <ScratchCard />

            <PrizeWheel />

            <CompatibilityCalc />

            <QuizWidget />

            <MoonPhaseWidget />

            <LetterSection />
          </main>

          <footer className="py-8 text-center">
            <p className="text-xs tracking-wider text-[#C9A0A0]/80">
              Fatto con affetto (e tanta pazienza) da Carlo · 2026
            </p>
          </footer>
        </div>
      )}
    </div>
  );
}

export default App;
