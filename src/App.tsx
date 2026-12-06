import { useState } from 'react';
import { Clapperboard, Dices, Mail } from 'lucide-react';
import { AmbientParticles } from './components/AmbientParticles';
import { CinemaSection } from './components/CinemaSection';
import { CompatibilityCalc } from './components/CompatibilityCalc';
import { ForHowLong } from './components/ForHowLong';
import { LetterSection } from './components/LetterSection';
import { MoonPhaseWidget } from './components/MoonPhaseWidget';
import { PhotoStack } from './components/PhotoStack';
import { PinGate } from './components/PinGate';
import { PrizeWheel } from './components/PrizeWheel';
import { QuizWidget } from './components/QuizWidget';
import { ScratchCard } from './components/ScratchCard';

const UNLOCK_SESSION_KEY = 'giulia_birthday_unlocked';

type MainSection = 'cinema' | 'games' | 'letter';
type GameTab = 'wheel' | 'scratch' | 'compat' | 'quiz' | 'moon';

export function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(UNLOCK_SESSION_KEY) === 'true';
  });
  const [section, setSection] = useState<MainSection>('cinema');
  const [gameTab, setGameTab] = useState<GameTab>('wheel');

  const handleUnlock = () => {
    sessionStorage.setItem(UNLOCK_SESSION_KEY, 'true');
    setUnlocked(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-svh w-full bg-[#FCF8F9] text-[#3E2E30] relative overflow-x-hidden">
      {/* Soft Ambient Depth Blobs */}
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
          {/* Compact Vibrant Header */}
          <header className="pt-8 pb-4 text-center">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A0A0] font-bold mb-1">
              04 Febbraio 2011 · Speciale Giulia
            </p>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[#8B6E6E]">
              Buon Compleanno! 🎂
            </h1>
            <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-[#F9C6C6] to-transparent mx-auto mt-2.5" />
          </header>

          {/* Interactive 2-Photo Polaroid Stack */}
          <PhotoStack />

          {/* Sleek Live Counter Capsule */}
          <div className="my-5">
            <ForHowLong />
          </div>

          {/* Interactive 3-Mode Hub Switcher (keeps page fast & uncluttered) */}
          <nav
            aria-label="Sezioni"
            className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#F9C6C6]/70 shadow-[0_6px_20px_rgba(139,110,110,0.08)] mb-5 sticky top-3 z-30"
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
              onClick={() => setSection('games')}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                section === 'games'
                  ? 'bg-[#8B6E6E] text-white shadow-sm'
                  : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
              }`}
            >
              <Dices className="w-3.5 h-3.5" />
              Giochi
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

          {/* Active Section Content */}
          <main key={section} className="animate-fade-in-up">
            {section === 'cinema' && <CinemaSection />}

            {section === 'games' && (
              <div className="space-y-4">
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar justify-center">
                  {(
                    [
                      { id: 'wheel', label: '🎡 Ruota' },
                      { id: 'scratch', label: '✨ Gratta' },
                      { id: 'compat', label: '💘 Test' },
                      { id: 'quiz', label: '❓ Quiz' },
                      { id: 'moon', label: '🌙 Luna' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGameTab(tab.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                        gameTab === tab.id
                          ? 'bg-[#FADADD] border-[#E5A5A5] text-[#5A3E3E] shadow-xs'
                          : 'bg-[#FFFDF9] border-[#8B6E6E]/15 text-[#8B6E6E]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div key={gameTab} className="animate-fade-in-up">
                  {gameTab === 'wheel' && <PrizeWheel />}
                  {gameTab === 'scratch' && <ScratchCard />}
                  {gameTab === 'compat' && <CompatibilityCalc />}
                  {gameTab === 'quiz' && <QuizWidget />}
                  {gameTab === 'moon' && <MoonPhaseWidget />}
                </div>
              </div>
            )}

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
