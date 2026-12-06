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

  const e = computeElapsed(APP_CONFIG.MET_DATE_ISO, now);

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#FFFDF9] via-[#FFF0F3] to-[#FFFDF9] border border-[#F9C6C6] px-4 py-3 shadow-[0_6px_20px_rgba(249,198,198,0.25)] flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-white border border-[#F9C6C6] flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4 text-[#E25555]" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-[#C9A0A0] font-bold">
            Insieme dal 16.09.2021
          </p>
          <p className="font-heading text-xs font-bold text-[#8B6E6E] truncate">
            {e.years}a · {e.months}m · {e.days}g ({e.totalDays.toLocaleString('it-IT')} giorni)
          </p>
        </div>
      </div>

      <div className="px-2.5 py-1 rounded-xl bg-[#8B6E6E] text-white font-mono text-xs font-bold tabular-nums shrink-0 shadow-sm">
        {String(e.hours).padStart(2, '0')}:{String(e.minutes).padStart(2, '0')}:
        {String(e.seconds).padStart(2, '0')}
      </div>
    </div>
  );
}
