import type { CSSProperties } from 'react';

interface Particle {
  id: number;
  kind: 'heart' | 'star';
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const PARTICLES: Particle[] = [
  { id: 1, kind: 'heart', left: '6%', size: 12, duration: '18s', delay: '-2s', opacity: 0.14 },
  { id: 2, kind: 'star', left: '14%', size: 10, duration: '23s', delay: '-8s', opacity: 0.09 },
  { id: 3, kind: 'heart', left: '22%', size: 14, duration: '20s', delay: '-5s', opacity: 0.12 },
  { id: 4, kind: 'star', left: '31%', size: 8, duration: '25s', delay: '-14s', opacity: 0.08 },
  { id: 5, kind: 'heart', left: '42%', size: 10, duration: '17s', delay: '-11s', opacity: 0.15 },
  { id: 6, kind: 'star', left: '53%', size: 11, duration: '22s', delay: '-3s', opacity: 0.1 },
  { id: 7, kind: 'heart', left: '64%', size: 15, duration: '19s', delay: '-16s', opacity: 0.13 },
  { id: 8, kind: 'star', left: '74%', size: 9, duration: '26s', delay: '-7s', opacity: 0.08 },
  { id: 9, kind: 'heart', left: '83%', size: 12, duration: '21s', delay: '-12s', opacity: 0.14 },
  { id: 10, kind: 'star', left: '92%', size: 10, duration: '24s', delay: '-4s', opacity: 0.09 },
];

export function AmbientParticles() {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => {
        const style: CSSProperties & { '--float-opacity': number } = {
          left: p.left,
          bottom: 0,
          width: p.size,
          height: p.size,
          '--float-opacity': p.opacity,
          animation: `${p.kind === 'heart' ? 'float-heart' : 'float-star'} ${
            p.duration
          } linear infinite`,
          animationDelay: p.delay,
        };

        return (
          <div key={p.id} className="absolute" style={style}>
            {p.kind === 'heart' ? (
              <svg viewBox="0 0 24 24" fill="#F9C6C6" className="w-full h-full">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="#C9A0A0" className="w-full h-full">
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
