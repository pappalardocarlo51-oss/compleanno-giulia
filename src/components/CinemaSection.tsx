import { useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Check,
  Clapperboard,
  Dices,
  Film,
  Lock,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Tv,
  Unlock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { APP_CONFIG } from '../config';
import { SEED_WATCHLIST } from '../data/seedWatchlist';
import { db, WATCHLIST_COLLECTION } from '../lib/firebase';
import { searchMediaMultiProvider } from '../lib/mediaSearch';
import type { MediaItem, SearchSuggestion, WatchStatus } from '../types/watchlist';

const LOCAL_STORAGE_KEY = 'giulia_cinema_watchlist_v1';

const STATUS_META: Record<
  WatchStatus,
  { label: string; badgeClass: string }
> = {
  to_watch: {
    label: 'Da vedere',
    badgeClass: 'bg-[#FFF0F3] text-[#8B6E6E] border-[#F9C6C6]',
  },
  watching: {
    label: 'In corso',
    badgeClass: 'bg-[#FEF3C7]/70 text-[#92400E] border-[#FCD34D]/60',
  },
  watched: {
    label: 'Guardato',
    badgeClass: 'bg-[#DCFCE7]/70 text-[#166534] border-[#86EFAC]/70',
  },
  proposed: {
    label: 'Proposto da Giulia',
    badgeClass: 'bg-[#F3E8FF]/80 text-[#6B21A8] border-[#D8B4FE]/70',
  },
};

function PosterThumb({ title, posterUrl, type }: { title: string; posterUrl: string; type: 'movie' | 'tv' }) {
  const [broken, setBroken] = useState(false);

  if (!posterUrl || broken) {
    return (
      <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-[#FFF0F3] to-[#FADADD] border border-[#F9C6C6] flex flex-col items-center justify-center p-1.5 text-center shrink-0">
        {type === 'tv' ? (
          <Tv className="w-5 h-5 text-[#8B6E6E] mb-1" />
        ) : (
          <Film className="w-5 h-5 text-[#8B6E6E] mb-1" />
        )}
        <span className="text-[9px] font-semibold text-[#8B6E6E] line-clamp-2 leading-tight">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={posterUrl}
      alt={title}
      onError={() => setBroken(true)}
      className="w-16 h-24 object-cover rounded-lg border border-[#8B6E6E]/15 shrink-0 bg-[#FFF0F3]"
      loading="lazy"
    />
  );
}

export function CinemaSection() {
  const [activeTab, setActiveTab] = useState<'list' | 'propose'>('list');
  const [filter, setFilter] = useState<'all' | WatchStatus>('all');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [syncMode, setSyncMode] = useState<'firebase' | 'local'>('firebase');

  // Admin unlock state (long-press 3s on badge OR secret PIN modal)
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminPinError, setAdminPinError] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  const pressIntervalRef = useRef<number | null>(null);
  const seededRef = useRef(false);

  // Search state ("Proponi")
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<SearchSuggestion | null>(null);
  const [proposalNote, setProposalNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [pickedItem, setPickedItem] = useState<MediaItem | null>(null);
  const [picking, setPicking] = useState(false);

  const handleRandomPick = () => {
    const candidates = items.filter((i) => i.status === 'to_watch' || i.status === 'watching');
    const pool = candidates.length > 0 ? candidates : items;
    if (pool.length === 0 || picking) return;

    setPicking(true);
    let ticks = 0;
    const interval = window.setInterval(() => {
      const rnd = pool[Math.floor(Math.random() * pool.length)];
      setPickedItem(rnd);
      ticks++;
      if (ticks >= 10) {
        clearInterval(interval);
        setPicking(false);
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#F9C6C6', '#E25555', '#FADADD', '#8B6E6E'],
        });
      }
    }, 80);
  };

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3000);
  };

  // Real-time Firestore listener + initial seed
  useEffect(() => {
    const colRef = collection(db, WATCHLIST_COLLECTION);
    const q = query(colRef, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      async (snapshot) => {
        setSyncMode('firebase');
        if (snapshot.empty && !seededRef.current) {
          seededRef.current = true;
          try {
            await Promise.all(
              SEED_WATCHLIST.map((item, idx) => {
                const id = `seed-${idx + 1}`;
                return setDoc(doc(db, WATCHLIST_COLLECTION, id), item);
              })
            );
          } catch {
            // Fallback to local seed if rules prevent write
            const fallback = SEED_WATCHLIST.map((item, idx) => ({
              ...item,
              id: `local-seed-${idx + 1}`,
            }));
            setItems(fallback);
          }
          setLoadingList(false);
          return;
        }

        const loaded: MediaItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MediaItem, 'id'>),
        }));
        setItems(loaded);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(loaded));
        setLoadingList(false);
      },
      () => {
        // Offline / Firestore permissions fallback
        setSyncMode('local');
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
          setItems(JSON.parse(saved) as MediaItem[]);
        } else {
          const seeded = SEED_WATCHLIST.map((item, idx) => ({
            ...item,
            id: `local-seed-${idx + 1}`,
          }));
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
          setItems(seeded);
        }
        setLoadingList(false);
      }
    );

    return () => unsub();
  }, []);

  // Debounced multi-provider search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const timer = setTimeout(async () => {
      const results = await searchMediaMultiProvider(q);
      setSuggestions(results);
      setSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // 3-second long-press handler on the Cinema badge
  const startLongPress = () => {
    if (isAdmin) return;
    const start = Date.now();
    pressIntervalRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / 3000) * 100);
      setPressProgress(pct);
      if (pct >= 100) {
        stopLongPress();
        setIsAdmin(true);
        showToast('Modalità Admin sbloccata 🔓');
      }
    }, 50);
  };

  const stopLongPress = () => {
    if (pressIntervalRef.current !== null) {
      clearInterval(pressIntervalRef.current);
      pressIntervalRef.current = null;
    }
    setPressProgress(0);
  };

  const handleAdminPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPinInput === APP_CONFIG.ADMIN_PIN) {
      setIsAdmin(true);
      setShowAdminModal(false);
      setAdminPinInput('');
      setAdminPinError(false);
      showToast('Modalità Admin sbloccata 🔓');
    } else {
      setAdminPinError(true);
    }
  };

  const persistLocal = (next: MediaItem[]) => {
    setItems(next);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
  };

  const handleAddItem = async (suggestion: SearchSuggestion) => {
    setSubmitting(true);
    const id = `${suggestion.id}-${Date.now()}`;
    const newItem: Omit<MediaItem, 'id'> = {
      title: suggestion.title,
      year: suggestion.year,
      type: suggestion.type,
      posterUrl: suggestion.posterUrl,
      status: isAdmin ? 'to_watch' : 'proposed',
      ...(suggestion.type === 'tv' ? { season: 1, episode: 1 } : {}),
      ...(proposalNote.trim() ? { note: proposalNote.trim() } : {}),
      addedBy: isAdmin ? 'carlo' : 'giulia',
      createdAt: Date.now(),
    };

    try {
      if (syncMode === 'firebase') {
        await setDoc(doc(db, WATCHLIST_COLLECTION, id), newItem);
      } else {
        persistLocal([{ id, ...newItem }, ...items]);
      }
      showToast(
        isAdmin
          ? `"${suggestion.title}" aggiunto in lista!`
          : `Proposta "${suggestion.title}" inviata a Carlo! 🎬`
      );
      setSelectedSuggestion(null);
      setProposalNote('');
      setSearchQuery('');
      setSuggestions([]);
      setActiveTab('list');
    } catch {
      persistLocal([{ id, ...newItem }, ...items]);
      showToast('Salvato localmente!');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateItem = async (id: string, patch: Partial<MediaItem>) => {
    if (!isAdmin) return;
    try {
      if (syncMode === 'firebase') {
        await updateDoc(doc(db, WATCHLIST_COLLECTION, id), patch);
      } else {
        persistLocal(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
      }
    } catch {
      persistLocal(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!isAdmin) return;
    try {
      if (syncMode === 'firebase') {
        await deleteDoc(doc(db, WATCHLIST_COLLECTION, id));
      } else {
        persistLocal(items.filter((it) => it.id !== id));
      }
      showToast('Titolo rimosso');
    } catch {
      persistLocal(items.filter((it) => it.id !== id));
    }
  };

  const filteredItems =
    filter === 'all' ? items : items.filter((item) => item.status === filter);

  return (
    <section className="paper-sheet-clean p-5">
      {/* Header + Secret Admin Long-Press Trigger */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onMouseDown={startLongPress}
          onMouseUp={stopLongPress}
          onMouseLeave={stopLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={stopLongPress}
          className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[11px] font-semibold tracking-wider uppercase select-none overflow-hidden"
        >
          {pressProgress > 0 && (
            <span
              className="absolute inset-y-0 left-0 bg-[#F9C6C6]/60 transition-all duration-75"
              style={{ width: `${pressProgress}%` }}
            />
          )}
          <Clapperboard className="w-3.5 h-3.5 text-[#E25555] relative z-10" />
          <span className="relative z-10">Cinema & Serie TV</span>
        </button>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => {
              setIsAdmin(false);
              showToast('Modalità Admin bloccata 🔒');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-[10px] font-bold uppercase tracking-wider cursor-pointer"
          >
            <Unlock className="w-3 h-3" />
            Admin
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAdminModal(true)}
            aria-label="Accesso Admin"
            className="p-1.5 rounded-full text-[#C9A0A0]/60 hover:text-[#8B6E6E] transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E]">
        La Nostra Watchlist
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mt-1 mb-3" />
      <p className="text-xs text-[#5A3E3E]/85 mb-4">
        Tutto quello che dobbiamo vedere (e che tu puntualmente dimenticherai).
      </p>

      {/* Toast Feedback */}
      {feedbackToast && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-[#8B6E6E] text-white text-xs font-medium text-center shadow-sm">
          {feedbackToast}
        </div>
      )}

      {/* Main 2-Tab Switcher ("La Lista" / "Proponi") */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FCF8F9] border border-[#F9C6C6]/60 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('list')}
          className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'list'
              ? 'bg-[#8B6E6E] text-white shadow-sm'
              : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
          }`}
        >
          La Lista ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('propose')}
          className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'propose'
              ? 'bg-[#8B6E6E] text-white shadow-sm'
              : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Proponi
        </button>
      </div>

      {/* TAB 1: LA LISTA */}
      {activeTab === 'list' && (
        <div>
          {/* Random Picker CTA to decide what to watch */}
          {items.length > 0 && (
            <div className="mb-3">
              <button
                type="button"
                onClick={handleRandomPick}
                disabled={picking}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#FADADD] via-[#F9C6C6] to-[#FADADD] border border-[#E5A5A5]/70 text-[#5A3E3E] text-xs font-bold shadow-sm active:scale-97 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Dices className={`w-4 h-4 text-[#A32A2A] ${picking ? 'animate-spin' : ''}`} />
                {picking ? 'Scelta in corso...' : 'Non sai cosa guardare? Scegli per noi!'}
              </button>

              {pickedItem && (
                <div className="mt-2.5 p-3 rounded-2xl bg-[#FFF0F3] border-2 border-[#E25555]/40 flex items-center gap-3 animate-fade-in-up">
                  <PosterThumb
                    title={pickedItem.title}
                    posterUrl={pickedItem.posterUrl}
                    type={pickedItem.type}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#E25555]">
                      🎲 Scelta di stasera
                    </p>
                    <p className="font-heading text-sm font-bold text-[#8B6E6E] truncate">
                      {pickedItem.title}
                    </p>
                    <p className="text-[11px] text-[#5A3E3E]/80">
                      {pickedItem.type === 'tv'
                        ? `Serie TV · St. ${pickedItem.season ?? 1} Ep. ${pickedItem.episode ?? 1}`
                        : `Film${pickedItem.year ? ` · ${pickedItem.year}` : ''}`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 no-scrollbar">
            {(
              [
                { id: 'all', label: 'Tutti' },
                { id: 'to_watch', label: 'Da vedere' },
                { id: 'watching', label: 'In corso' },
                { id: 'watched', label: 'Guardati' },
                { id: 'proposed', label: 'Proposte' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  filter === pill.id
                    ? 'bg-[#FADADD] border-[#E5A5A5] text-[#5A3E3E]'
                    : 'bg-[#FFFDF9] border-[#8B6E6E]/15 text-[#8B6E6E]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {loadingList ? (
            <div className="py-8 text-center text-xs text-[#C9A0A0]">
              Caricamento lista in corso...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#C9A0A0]">
              Nessun titolo in questa categoria. Proponine uno tu!
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const statusInfo = STATUS_META[item.status];
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-[#FCF8F9] border border-[#8B6E6E]/12 flex gap-3 items-start"
                  >
                    <PosterThumb
                      title={item.title}
                      posterUrl={item.posterUrl}
                      type={item.type}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-heading text-sm font-bold text-[#8B6E6E] leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-[11px] text-[#C9A0A0] font-medium">
                            {item.type === 'tv' ? 'Serie TV' : 'Film'}
                            {item.year ? ` · ${item.year}` : ''}
                          </p>
                        </div>
                      </div>

                      {/* Status & Progress Badges */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.label}
                        </span>
                        {item.type === 'tv' && item.status !== 'proposed' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-[#8B6E6E]/20 text-[#5A3E3E]">
                            Stagione {item.season ?? 1}, Episodio {item.episode ?? 1}
                          </span>
                        )}
                      </div>

                      {item.note && (
                        <p className="mt-1.5 text-[11px] italic text-[#5A3E3E]/80 bg-white/70 px-2 py-1 rounded-lg border border-[#F9C6C6]/40">
                          “{item.note}”
                        </p>
                      )}

                      {/* Admin-Only Controls */}
                      {isAdmin && (
                        <div className="mt-2.5 pt-2 border-t border-[#8B6E6E]/10 space-y-2">
                          <div className="flex flex-wrap gap-1">
                            {item.status === 'proposed' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { status: 'to_watch' })
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#DCFCE7] text-[#166534] text-[10px] font-bold cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                Approva
                              </button>
                            )}
                            {(['to_watch', 'watching', 'watched'] as const).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleUpdateItem(item.id, { status: st })}
                                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                                  item.status === st
                                    ? 'bg-[#8B6E6E] text-white border-[#8B6E6E]'
                                    : 'bg-white text-[#8B6E6E] border-[#8B6E6E]/20'
                                }`}
                              >
                                {STATUS_META[st].label}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label="Elimina"
                              className="ml-auto p-1 rounded-lg text-[#E25555] hover:bg-[#FFF0F3] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {item.type === 'tv' && (
                            <div className="flex items-center gap-3 text-[11px] text-[#5A3E3E]">
                              <div className="flex items-center gap-1">
                                <span className="font-semibold">Stag:</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateItem(item.id, {
                                      season: Math.max(1, (item.season ?? 1) - 1),
                                    })
                                  }
                                  className="w-5 h-5 rounded bg-white border border-[#8B6E6E]/20 flex items-center justify-center cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-4 text-center font-bold">
                                  {item.season ?? 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateItem(item.id, {
                                      season: (item.season ?? 1) + 1,
                                    })
                                  }
                                  className="w-5 h-5 rounded bg-white border border-[#8B6E6E]/20 flex items-center justify-center cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1">
                                <span className="font-semibold">Ep:</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateItem(item.id, {
                                      episode: Math.max(1, (item.episode ?? 1) - 1),
                                    })
                                  }
                                  className="w-5 h-5 rounded bg-white border border-[#8B6E6E]/20 flex items-center justify-center cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-5 text-center font-bold">
                                  {item.episode ?? 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateItem(item.id, {
                                      episode: (item.episode ?? 1) + 1,
                                    })
                                  }
                                  className="w-5 h-5 rounded bg-white border border-[#8B6E6E]/20 flex items-center justify-center cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROPONI */}
      {activeTab === 'propose' && (
        <div>
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-[#C9A0A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedSuggestion(null);
              }}
              placeholder="Cerca un film o una serie TV..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FCF8F9] border border-[#F9C6C6] text-sm text-[#3E2E30] placeholder:text-[#C9A0A0] focus:outline-none focus:ring-2 focus:ring-[#F9C6C6]"
            />
          </div>

          {searching && (
            <p className="text-xs text-[#C9A0A0] text-center py-4">
              Ricerca locandine in corso...
            </p>
          )}

          {!searching && searchQuery.trim().length >= 2 && suggestions.length === 0 && (
            <p className="text-xs text-[#C9A0A0] text-center py-4">
              Nessun risultato trovato. Prova con il titolo originale!
            </p>
          )}

          {/* Selected Confirmation Box */}
          {selectedSuggestion ? (
            <div className="p-3.5 rounded-2xl bg-[#FFF0F3] border border-[#F9C6C6] space-y-3">
              <div className="flex gap-3 items-center">
                <PosterThumb
                  title={selectedSuggestion.title}
                  posterUrl={selectedSuggestion.posterUrl}
                  type={selectedSuggestion.type}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-sm font-bold text-[#8B6E6E]">
                    {selectedSuggestion.title}
                  </p>
                  <p className="text-xs text-[#C9A0A0]">
                    {selectedSuggestion.type === 'tv' ? 'Serie TV' : 'Film'}
                    {selectedSuggestion.year ? ` · ${selectedSuggestion.year}` : ''}
                  </p>
                </div>
              </div>

              <input
                type="text"
                value={proposalNote}
                onChange={(e) => setProposalNote(e.target.value)}
                placeholder="Aggiungi una nota ironica (opzionale)..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#F9C6C6] text-xs text-[#3E2E30] placeholder:text-[#C9A0A0] focus:outline-none"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSuggestion(null)}
                  className="flex-1 py-2 rounded-xl bg-white border border-[#8B6E6E]/20 text-xs font-semibold text-[#8B6E6E] cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAddItem(selectedSuggestion)}
                  className="flex-1 py-2 rounded-xl bg-[#8B6E6E] text-white text-xs font-bold shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? 'Invio...'
                    : isAdmin
                    ? 'Aggiungi in Lista'
                    : 'Invia Proposta'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSuggestion(s)}
                  className="w-full text-left p-2.5 rounded-2xl bg-[#FCF8F9] hover:bg-[#FFF0F3] border border-[#8B6E6E]/10 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <PosterThumb
                    title={s.title}
                    posterUrl={s.posterUrl}
                    type={s.type}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-[#8B6E6E] truncate">
                      {s.title}
                    </p>
                    <p className="text-[11px] text-[#C9A0A0]">
                      {s.type === 'tv' ? 'Serie TV' : 'Film'}
                      {s.year ? ` · ${s.year}` : ''}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] text-[10px] font-bold border border-[#F9C6C6]">
                    Seleziona
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Secret Admin PIN Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-5">
          <form
            onSubmit={handleAdminPinSubmit}
            className="w-full max-w-[300px] paper-sheet-clean p-5 text-center space-y-3"
          >
            <h3 className="font-heading text-lg font-bold text-[#8B6E6E]">
              Modalità Admin (Carlo)
            </h3>
            <p className="text-xs text-[#5A3E3E]/80">
              Inserisci il PIN rapido per gestire la watchlist.
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={adminPinInput}
              onChange={(e) => {
                setAdminPinInput(e.target.value);
                setAdminPinError(false);
              }}
              placeholder="PIN Admin"
              autoFocus
              className="w-full text-center tracking-[0.3em] py-2 rounded-xl bg-[#FCF8F9] border border-[#F9C6C6] text-sm font-bold text-[#8B6E6E] focus:outline-none"
            />
            {adminPinError && (
              <p className="text-[11px] text-[#E25555] font-medium">
                PIN errato! Solo Carlo può entrare qui.
              </p>
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowAdminModal(false);
                  setAdminPinInput('');
                  setAdminPinError(false);
                }}
                className="flex-1 py-2 rounded-xl bg-[#FCF8F9] text-xs font-semibold text-[#8B6E6E] cursor-pointer"
              >
                Chiudi
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#8B6E6E] text-white text-xs font-bold cursor-pointer"
              >
                Sblocca
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
