import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { APP_CONFIG } from '../config';

interface DurationParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
}

function computeElapsed(fromIso: string, now: Date): DurationParts {
  const start = new Date(fromIso);
  if (now <= start) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalDays: 0 };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  let hours = now.getHours() - start.getHours();
  let minutes = now.getMinutes() - start.getMinutes();
  let seconds = now.getSeconds() - start.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

  return { years, months, days, hours, minutes, seconds, totalDays };
}

export function ForHowLong() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsed = computeElapsed(APP_CONFIG.MET_DATE_ISO, now);

  const tiles = [
    { label: 'Anni', value: elapsed.years },
    { label: 'Mesi', value: elapsed.months },
    { label: 'Giorni', value: elapsed.days },
    { label: 'Ore', value: elapsed.hours },
    { label: 'Minuti', value: elapsed.minutes },
    { label: 'Secondi', value: elapsed.seconds },
  ];

  return (
    <section className="paper-sheet-clean p-5 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase mb-2.5">
        <Clock className="w-3.5 h-3.5 text-[#E25555]" />
        Dal 16 Settembre 2021
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E] mb-1">
        Da quanto ci sopportiamo
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mx-auto mb-3" />

      <p className="text-xs text-[#5A3E3E]/85 leading-relaxed mb-4 max-w-[34ch] mx-auto">
        Ogni singolo secondo passato a darci ragione a vicenda (spoiler: avevi quasi sempre torto tu).
      </p>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="rounded-xl bg-[#FCF8F9] border border-[#F9C6C6]/60 py-2.5 px-2 shadow-[0_2px_8px_rgba(249,198,198,0.18)]"
          >
            <div className="font-heading text-2xl font-bold text-[#8B6E6E] tabular-nums leading-tight">
              {String(tile.value).padStart(2, '0')}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-[#C9A0A0] font-semibold mt-0.5">
              {tile.label}
            </div>
          </div>
        ))}
      </div>

      <div className="inline-block px-3.5 py-1.5 rounded-full bg-[#FFF0F3] border border-[#F9C6C6]/70 text-xs text-[#5A3E3E] font-medium">
        Totale: <strong className="text-[#8B6E6E]">{elapsed.totalDays.toLocaleString('it-IT')}</strong> giorni di pazienza reciproca
      </div>
    </section>
  );
}
