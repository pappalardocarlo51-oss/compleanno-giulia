import { useState } from 'react';
import { ArrowLeft, ChevronRight, Clapperboard, Disc3, Mail, StickyNote, Ticket } from 'lucide-react';
import { AmbientParticles } from './components/AmbientParticles';
import { CinemaSection } from './components/CinemaSection';
import { CouponSection } from './components/CouponSection';
import { ForHowLong } from './components/ForHowLong';
import { LetterSection } from './components/LetterSection';
import { NotesSection } from './components/NotesSection';
import { PhotoStack } from './components/PhotoStack';
import { PinGate } from './components/PinGate';
import { PlaylistSection } from './components/PlaylistSection';

const UNLOCK_SESSION_KEY = 'giulia_birthday_unlocked';

type ActiveView = 'home' | 'cinema' | 'letter' | 'notes' | 'playlist' | 'coupon';

export function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(UNLOCK_SESSION_KEY) === 'true';
  });
  const [activeView, setActiveView] = useState<ActiveView>('home');

  const handleUnlock = () => {
    sessionStorage.setItem(UNLOCK_SESSION_KEY, 'true');
    setUnlocked(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openView = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-svh w-full bg-[#FDF5F6] text-[#3A282A] relative overflow-x-hidden">
      <AmbientParticles />

      {!unlocked ? (
        <PinGate onUnlock={handleUnlock} />
      ) : (
        <div className="relative z-10 max-w-[440px] mx-auto px-5 pb-12 animate-reveal">
          {activeView === 'home' ? (
            <>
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

              {/* Tactile Polaroid Stack */}
              <div className="my-3">
                <PhotoStack />
              </div>

              {/* Ledger-style Live Counter */}
              <div className="my-5">
                <ForHowLong />
              </div>

              {/* Bento Desk Navigation Grid */}
              <nav aria-label="Indice sezioni" className="grid grid-cols-2 gap-3 mt-5">
                {/* Featured Full-Width Cinema Tile */}
                <button
                  type="button"
                  onClick={() => openView('cinema')}
                  className="col-span-2 text-left bg-[#FFFDF9] border border-[#F6DCE0] rounded-2xl p-4 shadow-[0_4px_18px_rgba(124,90,94,0.06)] active:scale-[0.98] transition-transform flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center shrink-0">
                      <Clapperboard className="w-5 h-5 text-[#C84B55]" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-heading text-2xl text-[#3A282A] leading-none">
                        Film & Serie TV
                      </h2>
                      <p className="text-xs text-[#7C5A5E] mt-1 truncate">
                        La lista, le saghe e le tue proposte
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7C5A5E] shrink-0" />
                </button>

                {/* Letter Tile (Stationery Dashed) */}
                <button
                  type="button"
                  onClick={() => openView('letter')}
                  className="text-left bg-[#FFFDF9] border-2 border-dashed border-[#7C5A5E]/35 rounded-2xl p-4 active:scale-[0.97] transition-transform flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center">
                    <Mail className="w-4 h-4 text-[#C84B55]" />
                  </div>
                  <div className="mt-3">
                    <h2 className="font-heading text-xl text-[#3A282A] leading-tight">
                      Lettera
                    </h2>
                    <p className="text-[11px] text-[#7C5A5E] mt-0.5">
                      Aprila per leggerla
                    </p>
                  </div>
                </button>

                {/* Notes Tile */}
                <button
                  type="button"
                  onClick={() => openView('notes')}
                  className="text-left bg-[#FFFDF9] border border-[#F6DCE0] rounded-2xl p-4 shadow-[0_3px_14px_rgba(124,90,94,0.05)] active:scale-[0.97] transition-transform flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center">
                    <StickyNote className="w-4 h-4 text-[#7C5A5E]" />
                  </div>
                  <div className="mt-3">
                    <h2 className="font-heading text-xl text-[#3A282A] leading-tight">
                      Note su di te
                    </h2>
                    <p className="text-[11px] text-[#7C5A5E] mt-0.5">
                      Frasi & manie
                    </p>
                  </div>
                </button>

                {/* Mixtape Vinyl Tile (High-Contrast Dark Espresso) */}
                <button
                  type="button"
                  onClick={() => openView('playlist')}
                  className="text-left bg-[#3A282A] text-[#FFFDF9] rounded-2xl p-4 shadow-[0_6px_20px_rgba(58,40,42,0.18)] active:scale-[0.97] transition-transform flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-[#FFFDF9]/10 flex items-center justify-center">
                    <Disc3 className="w-4 h-4 text-[#F6DCE0]" />
                  </div>
                  <div className="mt-3">
                    <h2 className="font-heading text-xl text-[#FFFDF9] leading-tight">
                      Mixtape
                    </h2>
                    <p className="text-[11px] text-[#F6DCE0]/80 mt-0.5">
                      Le nostre canzoni
                    </p>
                  </div>
                </button>

                {/* Coupon Ticket Tile */}
                <button
                  type="button"
                  onClick={() => openView('coupon')}
                  className="text-left bg-[#FFFDF9] border-2 border-dashed border-[#C84B55]/45 rounded-2xl p-4 active:scale-[0.97] transition-transform flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center">
                    <Ticket className="w-4 h-4 text-[#C84B55]" />
                  </div>
                  <div className="mt-3">
                    <h2 className="font-heading text-xl text-[#3A282A] leading-tight">
                      Buono
                    </h2>
                    <p className="text-[11px] text-[#7C5A5E] mt-0.5">
                      Regalo da riscattare
                    </p>
                  </div>
                </button>
              </nav>
            </>
          ) : (
            <div key={activeView} className="pt-4 animate-reveal">
              <div className="sticky top-0 z-30 bg-[#FDF5F6]/92 backdrop-blur-md py-3 mb-3 border-b border-[#F6DCE0]">
                <button
                  type="button"
                  onClick={() => openView('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C5A5E] hover:text-[#3A282A] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Torna alla home
                </button>
              </div>

              <main>
                {activeView === 'cinema' && <CinemaSection />}
                {activeView === 'letter' && <LetterSection />}
                {activeView === 'notes' && <NotesSection />}
                {activeView === 'playlist' && <PlaylistSection />}
                {activeView === 'coupon' && <CouponSection />}
              </main>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
