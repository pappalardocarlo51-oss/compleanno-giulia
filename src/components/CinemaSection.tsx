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
  ChevronDown,
  ChevronUp,
  Clapperboard,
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
import { db, WATCHLIST_COLLECTION } from '../lib/firebase';
import { searchMediaMultiProvider } from '../lib/mediaSearch';
import type { MediaItem, SearchSuggestion, SubMediaItem, WatchStatus } from '../types/watchlist';

const LOCAL_STORAGE_KEY = 'giulia_cinema_watchlist_v2';

const STATUS_META: Record<WatchStatus, { label: string; badgeClass: string }> = {
  to_watch: { label: 'Da vedere', badgeClass: 'bg-[#FFF0F3] text-[#8B6E6E] border-[#F9C6C6]' },
  watching: { label: 'In corso', badgeClass: 'bg-[#FEF3C7]/70 text-[#92400E] border-[#FCD34D]/60' },
  watched: { label: 'Guardato', badgeClass: 'bg-[#DCFCE7]/70 text-[#166534] border-[#86EFAC]/70' },
  proposed: { label: 'Proposto da Giulia', badgeClass: 'bg-[#F3E8FF]/80 text-[#6B21A8] border-[#D8B4FE]/70' },
};

function PosterThumb({ title, posterUrl, type }: { title: string; posterUrl: string; type: 'movie' | 'tv' }) {
  const [broken, setBroken] = useState(false);

  if (!posterUrl || broken) {
    return (
      <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-[#FFF0F3] to-[#FADADD] border border-[#F9C6C6] flex flex-col items-center justify-center p-1.5 text-center shrink-0">
        {type === 'tv' ? <Tv className="w-5 h-5 text-[#8B6E6E] mb-1" /> : <Film className="w-5 h-5 text-[#8B6E6E] mb-1" />}
        <span className="text-[9px] font-semibold text-[#8B6E6E] line-clamp-2 leading-tight">{title}</span>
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
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminPinError, setAdminPinError] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  const pressIntervalRef = useRef<number | null>(null);
  const seededRef = useRef(false);
  const repairedSeedRef = useRef(false);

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
              SEED_WATCHLIST.map((item, idx) =>
                setDoc(doc(db, WATCHLIST_COLLECTION, `seed-${idx + 1}`), item)
              )
            );
          } catch {
            setItems(SEED_WATCHLIST.map((item, idx) => ({ ...item, id: `local-seed-${idx + 1}` })));
          }
          setLoadingList(false);
          return;
        }

        const loaded: MediaItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MediaItem, 'id'>),
        }));

        // One-time repair for existing seed documents (posters & Star Wars subItems)
        if (!repairedSeedRef.current) {
          repairedSeedRef.current = true;
          SEED_WATCHLIST.forEach((seed, idx) => {
            const seedId = `seed-${idx + 1}`;
            const existing = loaded.find((item) => item.id === seedId);
            if (!existing) return;
            const patch: Partial<MediaItem> = {};
            if (existing.posterUrl !== seed.posterUrl) patch.posterUrl = seed.posterUrl;
            if (seed.subItems && (!existing.subItems || existing.subItems.length === 0)) {
              patch.subItems = seed.subItems;
            }
            if (Object.keys(patch).length > 0) {
              updateDoc(doc(db, WATCHLIST_COLLECTION, seedId), patch).catch(() => {});
            }
          });
        }

        setItems(loaded);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(loaded));
        setLoadingList(false);
      },
      () => {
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
      if (syncMode === 'firebase') await updateDoc(doc(db, WATCHLIST_COLLECTION, id), patch);
      else persistLocal(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    } catch {
      persistLocal(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    }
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
    try {
      if (syncMode === 'firebase') await deleteDoc(doc(db, WATCHLIST_COLLECTION, id));
      else persistLocal(items.filter((it) => it.id !== id));
      showToast('Titolo rimosso');
    } catch {
      persistLocal(items.filter((it) => it.id !== id));
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredItems = filter === 'all' ? items : items.filter((item) => item.status === filter);

  return (
    <section className="paper-sheet-clean p-5">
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
            className="p-1.5 rounded-full text-[#C9A0A0]/70 hover:text-[#8B6E6E] transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <h2 className="font-heading text-xl font-semibold text-[#8B6E6E]">
        Film che forse guarderò
      </h2>
      <div className="w-12 h-0.5 bg-[#F9C6C6] rounded-full mt-1 mb-3" />
      <p className="text-xs text-[#5A3E3E]/85 mb-4">
        Tutto quello che puntualmente dimenticherò di guardare
      </p>

      {feedbackToast && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-[#8B6E6E] text-white text-xs font-medium text-center shadow-sm">
          {feedbackToast}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FCF8F9] border border-[#F9C6C6]/60 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('list')}
          className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'list' ? 'bg-[#8B6E6E] text-white shadow-sm' : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
          }`}
        >
          La Lista ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('propose')}
          className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'propose' ? 'bg-[#8B6E6E] text-white shadow-sm' : 'text-[#8B6E6E] hover:bg-[#FFF0F3]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Proponi
        </button>
      </div>

      {activeTab === 'list' && (
        <div>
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
            <div className="py-8 text-center text-xs text-[#C9A0A0]">Caricamento lista in corso...</div>
          ) : filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#C9A0A0]">
              Nessun titolo in questa categoria. Proponine uno tu!
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const statusInfo = STATUS_META[item.status];
                const hasSaga = Boolean(item.subItems && item.subItems.length > 0);
                const isExpanded = Boolean(expandedIds[item.id]);
                const sagaWatched = item.subItems?.filter((s) => s.watched).length ?? 0;

                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-[#FCF8F9] border border-[#8B6E6E]/12"
                  >
                    <div
                      onClick={hasSaga ? () => toggleExpand(item.id) : undefined}
                      className={`flex gap-3 items-start ${hasSaga ? 'cursor-pointer' : ''}`}
                    >
                      <PosterThumb title={item.title} posterUrl={item.posterUrl} type={item.type} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-heading text-sm font-bold text-[#8B6E6E] leading-snug">
                              {item.title}
                            </h3>
                            <p className="text-[11px] text-[#C9A0A0] font-medium">
                              {item.type === 'tv' ? 'Serie TV' : hasSaga ? 'Saga Film' : 'Film'}
                              {item.year ? ` · ${item.year}` : ''}
                            </p>
                          </div>

                          {hasSaga && (
                            <span className="p-1 rounded-full bg-[#FFF0F3] text-[#8B6E6E] shrink-0">
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                          {hasSaga && item.subItems && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-[#F9C6C6] text-[#8B6E6E]">
                              {sagaWatched}/{item.subItems.length} film · Tocca per aprire
                            </span>
                          )}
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
                      </div>
                    </div>

                    {/* Expandable Saga Sub-Movies (e.g. Star Wars) */}
                    {hasSaga && isExpanded && item.subItems && (
                      <div className="mt-3 pt-2.5 border-t border-[#F9C6C6]/50 space-y-1.5 animate-fade-in-up">
                        {item.subItems.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white border border-[#8B6E6E]/10"
                          >
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-xs font-semibold truncate ${
                                  sub.watched ? 'line-through text-[#C9A0A0]' : 'text-[#5A3E3E]'
                                }`}
                              >
                                {sub.title}
                              </p>
                              {sub.year && (
                                <p className="text-[10px] text-[#C9A0A0]">{sub.year}</p>
                              )}
                            </div>

                            {isAdmin ? (
                              <button
                                type="button"
                                onClick={() => handleToggleSubItem(item, sub.id)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer transition-colors ${
                                  sub.watched
                                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                                    : 'bg-[#FFF0F3] border-[#F9C6C6] text-[#8B6E6E]'
                                }`}
                              >
                                {sub.watched ? 'Guardato ✓' : 'Segna visto'}
                              </button>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  sub.watched
                                    ? 'bg-[#DCFCE7]/70 border-[#86EFAC]/70 text-[#166534]'
                                    : 'bg-[#FFF0F3] border-[#F9C6C6] text-[#8B6E6E]'
                                }`}
                              >
                                {sub.watched ? 'Guardato' : 'Da vedere'}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Admin-Only Controls */}
                    {isAdmin && (
                      <div className="mt-2.5 pt-2 border-t border-[#8B6E6E]/10 space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {item.status === 'proposed' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateItem(item.id, { status: 'to_watch' })}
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
                                  handleUpdateItem(item.id, { season: Math.max(1, (item.season ?? 1) - 1) })
                                }
                                className="w-5 h-5 rounded bg-white border border-[#8B6E6E]/20 flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-4 text-center font-bold">{item.season ?? 1}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { season: (item.season ?? 1) + 1 })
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
                                  handleUpdateItem(item.id, { episode: Math.max(1, (item.episode ?? 1) - 1) })
                                }
                                className="w-5 h-5 rounded bg-white border border-[#8B6E6E]/20 flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-5 text-center font-bold">{item.episode ?? 1}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(item.id, { episode: (item.episode ?? 1) + 1 })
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
                );
              })}
            </div>
          )}
        </div>
      )}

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

          {searching && <p className="text-xs text-[#C9A0A0] text-center py-4">Ricerca locandine in corso...</p>}

          {!searching && searchQuery.trim().length >= 2 && suggestions.length === 0 && (
            <p className="text-xs text-[#C9A0A0] text-center py-4">
              Nessun risultato trovato. Prova con il titolo originale!
            </p>
          )}

          {selectedSuggestion ? (
            <div className="p-3.5 rounded-2xl bg-[#FFF0F3] border border-[#F9C6C6] space-y-3">
              <div className="flex gap-3 items-center">
                <PosterThumb
                  title={selectedSuggestion.title}
                  posterUrl={selectedSuggestion.posterUrl}
                  type={selectedSuggestion.type}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-sm font-bold text-[#8B6E6E]">{selectedSuggestion.title}</p>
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
                  {submitting ? 'Invio...' : isAdmin ? 'Aggiungi in Lista' : 'Invia Proposta'}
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
                  <PosterThumb title={s.title} posterUrl={s.posterUrl} type={s.type} />
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-[#8B6E6E] truncate">{s.title}</p>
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

      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-5">
          <form onSubmit={handleAdminPinSubmit} className="w-full max-w-[300px] paper-sheet-clean p-5 text-center space-y-3">
            <h3 className="font-heading text-lg font-bold text-[#8B6E6E]">Modalità Admin (Carlo)</h3>
            <p className="text-xs text-[#5A3E3E]/80">Inserisci il PIN rapido per gestire la watchlist.</p>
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
              <p className="text-[11px] text-[#E25555] font-medium">PIN errato! Solo Carlo può entrare qui.</p>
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
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[#8B6E6E] text-white text-xs font-bold cursor-pointer">
                Sblocca
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
