import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../config';

interface DurationParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeElapsed(fromIso: string, now: Date): DurationParts {
  const start = new Date(fromIso);
  if (now <= start) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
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

  return { years, months, days, hours, minutes, seconds };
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
    <div className="bg-[#FFFDF9] border border-[#F6DCE0] rounded-xl px-3 py-3 shadow-[0_2px_12px_rgba(124,90,94,0.06)]">
      <p className="text-xs text-[#7C5A5E] font-medium text-center mb-2.5">
        Vedi un po’ da quanti giorni ti sopporto
      </p>

      <div className="grid grid-cols-6 divide-x divide-[#F6DCE0]">
        {items.map((item) => (
          <div key={item.label} className="text-center px-1">
            <div className="font-heading text-xl text-[#3A282A] tabular-nums leading-none">
              {item.value}
            </div>
            <div className="text-[10px] text-[#7C5A5E] font-medium mt-1">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
