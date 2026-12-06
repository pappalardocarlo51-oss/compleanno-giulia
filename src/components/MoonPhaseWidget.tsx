import { Moon } from 'lucide-react';
import { APP_CONFIG } from '../config';

function getMoonData(isoDate: string) {
  const target = new Date(isoDate).getTime();
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicMonth = 29.53058867 * 86400 * 1000;
  const phaseRatio = (((target - knownNewMoon) % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(phaseRatio * 2 * Math.PI)) / 2) * 100);

  let name = 'Luna Crescente';
  if (phaseRatio < 0.03 || phaseRatio > 0.97) name = 'Luna Nuova';
  else if (phaseRatio < 0.22) name = 'Luna Crescente';
  else if (phaseRatio < 0.28) name = 'Primo Quarto';
  else if (phaseRatio < 0.47) name = 'Gibbosa Crescente';
  else if (phaseRatio < 0.53) name = 'Luna Piena';
  else if (phaseRatio < 0.72) name = 'Gibbosa Calante';
  else if (phaseRatio < 0.78) name = 'Ultimo Quarto';
  else name = 'Luna Calante';

  return { illumination, name };
}

export function MoonPhaseWidget() {
  const { illumination, name } = getMoonData(APP_CONFIG.BIRTH_DATE_ISO);

  return (
    <section className="paper-sheet-clean p-5 text-center bg-gradient-to-b from-[#FFFDF9] to-[#FFF0F3]/60">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase mb-2.5">
        <Moon className="w-3.5 h-3.5 text-[#8B6E6E]" />
        4 Febbraio 2011
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E] mb-1">
        La Luna Quando Sei Nata
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mx-auto mb-4" />

      {/* Astronomical Moon SVG */}
      <div className="w-28 h-28 mx-auto rounded-full bg-[#2E2224] p-3 shadow-[0_10px_26px_rgba(139,110,110,0.22)] flex items-center justify-center mb-3 relative overflow-hidden">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF8E7" />
              <stop offset="100%" stopColor="#F9D8D8" />
            </radialGradient>
          </defs>
          {/* Dark side */}
          <circle cx="50" cy="50" r="42" fill="#3E2E30" />
          {/* Thin waxing crescent (~2-3% illumination on right edge) */}
          <path
            d="M 50 8 A 42 42 0 0 1 50 92 A 37 42 0 0 0 50 8 Z"
            fill="url(#moonGlow)"
          />
        </svg>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#F9C6C6] text-xs font-bold text-[#8B6E6E] mb-3">
        <span>{name}</span>
        <span className="text-[#C9A0A0]">·</span>
        <span>{illumination}% illuminata</span>
      </div>

      <p className="text-xs text-[#5A3E3E]/85 leading-relaxed max-w-[34ch] mx-auto">
        Quel giorno la luna era illuminata appena al {illumination}%: praticamente si era nascosta pure lei per capire cosa stesse per succedere sulla Terra.
      </p>
    </section>
  );
}
