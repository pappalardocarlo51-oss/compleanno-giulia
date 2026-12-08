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

  if (seconds < 0) { seconds += 60; minutes -= 1; }
  if (minutes < 0) { minutes += 60; hours -= 1; }
  if (hours < 0) { hours += 24; days -= 1; }
  if (days < 0) {
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) { months += 12; years -= 1; }

  const totalDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return { years, months, days, hours, minutes, seconds, totalDays };
}

export function ForHowLong() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const e = computeElapsed(APP_CONFIG.MET_DATE_ISO, now);

  const items = [
    { label: 'Anni', value: e.years },
    { label: 'Mesi', value: e.months },
    { label: 'Giorni', value: e.days },
    { label: 'Ore', value: String(e.hours).padStart(2, '0') },
    { label: 'Min', value: String(e.minutes).padStart(2, '0') },
    { label: 'Sec', value: String(e.seconds).padStart(2, '0') },
  ];

  return (
    <div className="rounded-2xl bg-[#FFFDF9] border border-[#F9C6C6] p-3.5 shadow-[0_6px_20px_rgba(249,198,198,0.22)]">
      <div className="flex items-center justify-center gap-1.5 mb-2.5">
        <Clock className="w-3.5 h-3.5 text-[#E25555]" />
        <span className="text-[11px] uppercase tracking-wider text-[#8B6E6E] font-bold">
          Dal 16 Settembre 2021 ({e.totalDays.toLocaleString('it-IT')} giorni)
        </span>
      </div>

      <div className="grid grid-cols-6 gap-1.5">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-[#FFF0F3]/80 border border-[#F9C6C6]/60 py-1.5 px-1 text-center"
          >
            <div className="font-heading text-base font-bold text-[#5A3E3E] tabular-nums leading-tight">
              {item.value}
            </div>
            <div className="text-[9px] uppercase tracking-wider text-[#8B6E6E] font-bold mt-0.5">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
