import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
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
import { APP_CONFIG } from '../config';
import { SEED_WATCHLIST } from '../data/seedWatchlist';
import { searchMediaMultiProvider } from '../lib/mediaSearch';
import type { MediaItem, SearchSuggestion, SubMediaItem, WatchStatus } from '../types/watchlist';

const LOCAL_STORAGE_KEY = 'giulia_cinema_watchlist_v4';

const STATUS_META: Record<WatchStatus, { label: string; badgeClass: string }> = {
  to_watch: { label: 'Da vedere', badgeClass: 'bg-[#FDF5F6] text-[#7C5A5E] border-[#F6DCE0]' },
  watching: { label: 'In corso', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  watched: { label: 'Guardato', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  proposed: { label: 'Proposto da Giulia', badgeClass: 'bg-purple-50 text-purple-800 border-purple-200' },
};

function buildInitialSeed(): MediaItem[] {
  return SEED_WATCHLIST.map((item, idx) => ({
    ...item,
    id: `seed-${idx + 1}`,
  }));
}

function mergeMissingSeeds(existing: MediaItem[]): { merged: MediaItem[]; changed: boolean } {
  let changed = false;
  const result = [...existing];
  const existingTitles = new Set(existing.map((it) => it.title.toLowerCase().trim()));

  SEED_WATCHLIST.forEach((seed, idx) => {
    const key = seed.title.toLowerCase().trim();
    const match = result.find((it) => it.title.toLowerCase().trim() === key);
    if (!match && !existingTitles.has(key)) {
      result.push({ ...seed, id: `seed-v2-${idx + 1}` });
      changed = true;
    } else if (match) {
      if (match.posterUrl !== seed.posterUrl) {
        match.posterUrl = seed.posterUrl;
        changed = true;
      }
      if (seed.subItems && (!match.subItems || match.subItems.length === 0)) {
        match.subItems = seed.subItems;
        changed = true;
      }
    }
  });

  return { merged: result, changed };
}

function PosterThumb({ title, posterUrl, type }: { title: string; posterUrl: string; type: 'movie' | 'tv' }) {
  const [broken, setBroken] = useState(false);

  if (!posterUrl || broken) {
    return (
      <div className="w-14 h-[84px] rounded-md bg-[#FDF5F6] border border-[#F6DCE0] flex flex-col items-center justify-center p-1 text-center shrink-0">
        {type === 'tv' ? <Tv className="w-4 h-4 text-[#7C5A5E] mb-1" /> : <Film className="w-4 h-4 text-[#7C5A5E] mb-1" />}
        <span className="text-[9px] font-medium text-[#7C5A5E] line-clamp-2 leading-tight">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={posterUrl}
      alt={title}
      onError={() => setBroken(true)}
      className="w-14 h-[84px] object-cover rounded-md border border-[#3A282A]/10 shrink-0 bg-[#FDF5F6]"
      loading="lazy"
    />
  );
}

export function CinemaSection() {
  const [activeTab, setActiveTab] = useState<'list' | 'propose'>('list');
  const [filter, setFilter] = useState<'all' | WatchStatus>('all');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminPinError, setAdminPinError] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  const pressIntervalRef = useRef<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<SearchSuggestion | null>(null);
  const [proposalNote, setProposalNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3000);
  };

  const saveRemote = useCallback(async (next: MediaItem[]) => {
    setItems(next);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
    try {
      const res = await fetch('/api/watchlist', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: next }),
      });
      if (!res.ok) throw new Error('Sync failed');
    } catch {
      showToast('Sincronizzazione non riuscita, riprova tra poco.');
    }
  }, []);

  const fetchRemote = useCallback(async (isInitial = false) => {
    try {
      const res = await fetch(`/api/watchlist?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Fetch failed');
      const data = (await res.json()) as { items: MediaItem[] | null };
      if (data.items === null) {
        const seeded = buildInitialSeed();
        await saveRemote(seeded);
      } else {
        const { merged, changed } = mergeMissingSeeds(data.items);
        if (changed) {
          await saveRemote(merged);
        } else {
          setItems(merged);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
        }
      }
    } catch {
      if (isInitial) {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
          const { merged } = mergeMissingSeeds(JSON.parse(saved) as MediaItem[]);
          setItems(merged);
        } else {
          setItems(buildInitialSeed());
        }
      }
    } finally {
      if (isInitial) setLoadingList(false);
    }
  }, [saveRemote]);

  useEffect(() => {
    fetchRemote(true);
    const poll = window.setInterval(() => fetchRemote(false), 8000);
    const onFocus = () => fetchRemote(false);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(poll);
      window.removeEventListener('focus', onFocus);
    };
  }, [fetchRemote]);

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

  const startLongPress = () => {
    if (isAdmin) return;
    const start = Date.now();
    pressIntervalRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / 3000) * 100);
      setPressProgress(pct);
      if (pct >= 100) {
        stopLongPress();
        setIsAdmin(true);
        showToast('Modalità Admin sbloccata');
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
      showToast('Modalità Admin sbloccata');
    } else {
      setAdminPinError(true);
    }
  };

  const handleAddItem = async (suggestion: SearchSuggestion) => {
    setSubmitting(true);
    const id = `${suggestion.id}-${Date.now()}`;
    const newItem: MediaItem = {
      id,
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

    await saveRemote([newItem, ...items]);
    showToast(
      isAdmin
        ? `"${suggestion.title}" aggiunto in lista`
        : `Proposta "${suggestion.title}" inviata`
    );
    setSelectedSuggestion(null);
    setProposalNote('');
    setSearchQuery('');
    setSuggestions([]);
    setActiveTab('list');
    setSubmitting(false);
  };

  const handleUpdateItem = async (id: string, patch: Partial<MediaItem>) => {
    if (!isAdmin) return;
    const next = items.map((it) => (it.id === id ? { ...it, ...patch } : it));
    await saveRemote(next);
  };

  const handleToggleSubItem = async (item: MediaItem, subId: string) => {
    if (!isAdmin || !item.subItems) return;
    const updatedSubs: SubMediaItem[] = item.subItems.map((s) =>
      s.id === subId ? { ...s, watched: !s.watched } : s
    );
    const watchedCount = updatedSubs.filter((s) => s.watched).length;
    const nextStatus: WatchStatus =
      watchedCount === 0
        ? 'to_watch'
        : watchedCount === updatedSubs.length
        ? 'watched'
        : 'watching';

    await handleUpdateItem(item.id, { subItems: updatedSubs, status: nextStatus });
  };

  const handleDeleteItem = async (id: string) => {
    if (!isAdmin) return;
    await saveRemote(items.filter((it) => it.id !== id));
    showToast('Titolo rimosso');
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredItems = filter === 'all' ? items : items.filter((item) => item.status === filter);

  return (
    <section className="bg-[#FFFDF9] border border-[#F6DCE0] rounded-2xl p-5 shadow-[0_4px_20px_rgba(124,90,94,0.06)]">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2 mb-1">
        <div
          onMouseDown={startLongPress}
          onMouseUp={stopLongPress}
          onMouseLeave={stopLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={stopLongPress}
          className="relative select-none"
        >
          {pressProgress > 0 && (
            <div
              className="h-0.5 bg-[#C84B55] rounded-full mb-1 transition-all duration-75"
              style={{ width: `${pressProgress}%` }}
            />
          )}
          <h2 className="font-heading text-2xl text-[#3A282A] leading-tight">
            Film che forse guarderò
          </h2>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => {
              setIsAdmin(false);
              showToast('Modalità Admin bloccata');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold cursor-pointer shrink-0"
          >
            <Unlock className="w-3 h-3" />
            Admin
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAdminModal(true)}
            aria-label="Accesso Admin"
            className="p-1.5 rounded-full text-[#7C5A5E]/50 hover:text-[#3A282A] transition-colors cursor-pointer shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-xs text-[#7C5A5E] mb-4">
        Tutto quello che puntualmente dimenticherò di guardare
      </p>

      {feedbackToast && (
        <div className="mb-3 px-3 py-2 rounded-lg bg-[#3A282A] text-[#FFFDF9] text-xs font-medium text-center">
          {feedbackToast}
        </div>
      )}

      {/* List / Propose Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('list')}
          className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'list' ? 'bg-[#3A282A] text-[#FFFDF9]' : 'text-[#7C5A5E]'
          }`}
        >
          La Lista ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('propose')}
          className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'propose' ? 'bg-[#3A282A] text-[#FFFDF9]' : 'text-[#7C5A5E]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Proponi
        </button>
      </div>

      {activeTab === 'list' && (
        <div>
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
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
                className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  filter === pill.id
                    ? 'bg-[#F6DCE0] border-[#C84B55]/30 text-[#3A282A]'
                    : 'bg-transparent border-[#F6DCE0] text-[#7C5A5E]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {loadingList ? (
            <div className="py-8 text-center text-xs text-[#7C5A5E]">Caricamento lista in corso...</div>
          ) : filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#7C5A5E]">
              Nessun titolo in questa categoria.
            </div>
          ) : (
            <div className="divide-y divide-[#F6DCE0]">
              {filteredItems.map((item) => {
                const statusInfo = STATUS_META[item.status];
                const hasSaga = Boolean(item.subItems && item.subItems.length > 0);
                const isExpanded = Boolean(expandedIds[item.id]);
                const sagaWatched = item.subItems?.filter((s) => s.watched).length ?? 0;

                return (
                  <div key={item.id} className="py-3.5 first:pt-2 last:pb-1">
                    <div
                      onClick={hasSaga ? () => toggleExpand(item.id) : undefined}
                      className={`flex gap-3 items-start ${hasSaga ? 'cursor-pointer' : ''}`}
                    >
                      <PosterThumb title={item.title} posterUrl={item.posterUrl} type={item.type} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-heading text-lg text-[#3A282A] leading-tight">
                              {item.title}
                            </h3>
                            <p className="text-[11px] text-[#7C5A5E] mt-0.5">
                              {item.type === 'tv' ? 'Serie TV' : hasSaga ? 'Saga' : 'Film'}
                              {item.year ? ` (${item.year})` : ''}
                            </p>
                          </div>

                          {hasSaga && (
                            <span className="p-1 rounded-full bg-[#FDF5F6] text-[#7C5A5E] shrink-0">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusInfo.badgeClass}`}>
                            {statusInfo.label}
                          </span>
                          {hasSaga && item.subItems && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FDF5F6] border border-[#F6DCE0] text-[#7C5A5E]">
                              {sagaWatched}/{item.subItems.length} visti
                            </span>
                          )}
                          {item.type === 'tv' && item.status !== 'proposed' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FDF5F6] border border-[#F6DCE0] text-[#3A282A]">
                              Stagione {item.season ?? 1}, Episodio {item.episode ?? 1}
                            </span>
                          )}
                        </div>

                        {item.note && (
                          <p className="mt-1.5 text-[11px] italic text-[#7C5A5E]">
                            “{item.note}”
                          </p>
                        )}
                      </div>
                    </div>

                    {hasSaga && isExpanded && item.subItems && (
                      <div className="mt-3 pl-3 border-l-2 border-[#F6DCE0] space-y-1.5 animate-reveal">
                        {item.subItems.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between gap-2 py-1.5"
                          >
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-xs font-medium truncate ${
                                  sub.watched ? 'line-through text-[#7C5A5E]/60' : 'text-[#3A282A]'
                                }`}
                              >
                                {sub.title}
                              </p>
                              {sub.year && (
                                <p className="text-[10px] text-[#7C5A5E]/80">{sub.year}</p>
                              )}
                            </div>

                            {isAdmin ? (
                              <button
                                type="button"
                                onClick={() => handleToggleSubItem(item, sub.id)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer transition-colors ${
                                  sub.watched
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : 'bg-[#FDF5F6] border-[#F6DCE0] text-[#7C5A5E]'
                                }`}
                              >
                                {sub.watched ? 'Guardato ✓' : 'Segna visto'}
                              </button>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                                  sub.watched
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : 'bg-[#FDF5F6] border-[#F6DCE0] text-[#7C5A5E]'
                                }`}
                              >
                                {sub.watched ? 'Guardato' : 'Da vedere'}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {isAdmin && (
                      <div className="mt-2.5 pt-2 border-t border-[#F6DCE0]/70 space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {item.status === 'proposed' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateItem(item.id, { status: 'to_watch' })}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold cursor-pointer"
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
                              className={`px-2 py-1 rounded-md text-[10px] font-medium border cursor-pointer ${
                                item.status === st
                                  ? 'bg-[#3A282A] text-[#FFFDF9] border-[#3A282A]'
                                  : 'bg-[#FDF5F6] text-[#7C5A5E] border-[#F6DCE0]'
                              }`}
                            >
                              {STATUS_META[st].label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            aria-label="Elimina"
                            className="ml-auto p-1 rounded-md text-[#C84B55] hover:bg-[#FDF5F6] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.type === 'tv' && (
                          <div className="flex items-center gap-3 text-[11px] text-[#3A282A]">
                            <div className="flex items-center gap-1">
                              <span className="font-medium text-[#7C5A5E]">Stag:</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { season: Math.max(1, (item.season ?? 1) - 1) })
                                }
                                className="w-5 h-5 rounded bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-4 text-center font-semibold">{item.season ?? 1}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { season: (item.season ?? 1) + 1 })
                                }
                                className="w-5 h-5 rounded bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-1">
                              <span className="font-medium text-[#7C5A5E]">Ep:</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { episode: Math.max(1, (item.episode ?? 1) - 1) })
                                }
                                className="w-5 h-5 rounded bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-5 text-center font-semibold">{item.episode ?? 1}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { episode: (item.episode ?? 1) + 1 })
                                }
                                className="w-5 h-5 rounded bg-[#FDF5F6] border border-[#F6DCE0] flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'propose' && (
        <div>
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-[#7C5A5E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedSuggestion(null);
              }}
              placeholder="Cerca un film o una serie TV..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] text-sm text-[#3A282A] placeholder:text-[#7C5A5E]/60 focus:outline-none focus:border-[#C84B55]/50"
            />
          </div>

          {searching && <p className="text-xs text-[#7C5A5E] text-center py-4">Ricerca locandine in corso...</p>}

          {!searching && searchQuery.trim().length >= 2 && suggestions.length === 0 && (
            <p className="text-xs text-[#7C5A5E] text-center py-4">
              Nessun risultato trovato. Prova con il titolo originale.
            </p>
          )}

          {selectedSuggestion ? (
            <div className="p-3.5 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] space-y-3">
              <div className="flex gap-3 items-center">
                <PosterThumb
                  title={selectedSuggestion.title}
                  posterUrl={selectedSuggestion.posterUrl}
                  type={selectedSuggestion.type}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-lg text-[#3A282A]">{selectedSuggestion.title}</p>
                  <p className="text-xs text-[#7C5A5E]">
                    {selectedSuggestion.type === 'tv' ? 'Serie TV' : 'Film'}
                    {selectedSuggestion.year ? ` (${selectedSuggestion.year})` : ''}
                  </p>
                </div>
              </div>

              <input
                type="text"
                value={proposalNote}
                onChange={(e) => setProposalNote(e.target.value)}
                placeholder="Aggiungi una nota (opzionale)..."
                className="w-full px-3 py-2 rounded-lg bg-[#FFFDF9] border border-[#F6DCE0] text-xs text-[#3A282A] placeholder:text-[#7C5A5E]/60 focus:outline-none"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSuggestion(null)}
                  className="flex-1 py-2 rounded-lg bg-[#FFFDF9] border border-[#F6DCE0] text-xs font-medium text-[#7C5A5E] cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAddItem(selectedSuggestion)}
                  className="flex-1 py-2 rounded-lg bg-[#3A282A] text-[#FFFDF9] text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Invio...' : isAdmin ? 'Aggiungi in Lista' : 'Invia Proposta'}
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#F6DCE0] max-h-[340px] overflow-y-auto">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSuggestion(s)}
                  className="w-full text-left py-2.5 flex items-center gap-3 hover:bg-[#FDF5F6]/70 transition-colors cursor-pointer"
                >
                  <PosterThumb title={s.title} posterUrl={s.posterUrl} type={s.type} />
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-base text-[#3A282A] truncate">{s.title}</p>
                    <p className="text-[11px] text-[#7C5A5E]">
                      {s.type === 'tv' ? 'Serie TV' : 'Film'}
                      {s.year ? ` (${s.year})` : ''}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FDF5F6] text-[#7C5A5E] text-[10px] font-semibold border border-[#F6DCE0]">
                    Seleziona
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-[#3A282A]/30 backdrop-blur-[2px] flex items-center justify-center p-5">
          <form onSubmit={handleAdminPinSubmit} className="w-full max-w-[300px] bg-[#FFFDF9] border border-[#F6DCE0] rounded-2xl p-5 text-center space-y-3 shadow-xl">
            <h3 className="font-heading text-2xl text-[#3A282A]">Modalità Admin</h3>
            <p className="text-xs text-[#7C5A5E]">Inserisci il PIN rapido per gestire la watchlist.</p>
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
              className="w-full text-center tracking-[0.3em] py-2 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] text-sm font-semibold text-[#3A282A] focus:outline-none"
            />
            {adminPinError && (
              <p className="text-[11px] text-[#C84B55] font-medium">PIN errato.</p>
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowAdminModal(false);
                  setAdminPinInput('');
                  setAdminPinError(false);
                }}
                className="flex-1 py-2 rounded-xl bg-[#FDF5F6] text-xs font-medium text-[#7C5A5E] cursor-pointer"
              >
                Chiudi
              </button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[#3A282A] text-[#FFFDF9] text-xs font-semibold cursor-pointer">
                Sblocca
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
