import { Disc3, ExternalLink } from 'lucide-react';

const PLACEHOLDER_TRACKS = [
  { id: 1, title: 'Canzone #1 (Da scegliere)', artist: '[Artista / Link Spotify o YouTube]', url: '#' },
  { id: 2, title: 'Canzone #2 (Da scegliere)', artist: '[Artista / Link Spotify o YouTube]', url: '#' },
  { id: 3, title: 'Canzone #3 (Da scegliere)', artist: '[Artista / Link Spotify o YouTube]', url: '#' },
];

export function PlaylistSection() {
  return (
    <section className="bg-[#FFFDF9] border border-[#F6DCE0] rounded-2xl p-5 shadow-[0_4px_20px_rgba(124,90,94,0.06)]">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-heading text-2xl text-[#3A282A] leading-tight">
          Il nostro Mixtape
        </h2>
        <span className="text-[11px] font-medium text-[#7C5A5E] px-2.5 py-0.5 rounded-full bg-[#FDF5F6] border border-[#F6DCE0]">
          Lato A
        </span>
      </div>
      <p className="text-xs text-[#7C5A5E] mb-4">
        Bozza layout — brani reali da inserire in seguito
      </p>

      <div className="divide-y divide-[#F6DCE0]">
        {PLACEHOLDER_TRACKS.map((track) => (
          <div
            key={track.id}
            className="py-3 first:pt-1 last:pb-1 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full bg-[#3A282A] text-[#FFFDF9] flex items-center justify-center shrink-0">
              <Disc3 className="w-5 h-5 text-[#F6DCE0]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#3A282A] truncate">
                {track.title}
              </p>
              <p className="text-[11px] text-[#7C5A5E] italic truncate">
                {track.artist}
              </p>
            </div>
            <span className="p-2 rounded-full bg-[#FDF5F6] border border-[#F6DCE0] text-[#7C5A5E] shrink-0">
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
