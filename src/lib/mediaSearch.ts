import type { SearchSuggestion } from '../types/watchlist';

interface TmdbSearchResult {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
}

interface TvMazeResult {
  show: {
    id: number;
    name: string;
    premiered?: string;
    image?: {
      medium?: string;
      original?: string;
    } | null;
    summary?: string;
  };
}

interface ItunesMovieResult {
  trackId: number;
  trackName: string;
  releaseDate?: string;
  artworkUrl100?: string;
  shortDescription?: string;
  longDescription?: string;
}

interface OmdbSearchItem {
  imdbID: string;
  Title: string;
  Year: string;
  Type: string;
  Poster: string;
}

async function searchTmdb(query: string, apiKey: string): Promise<SearchSuggestion[]> {
  const url = `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(
    apiKey
  )}&language=it-IT&query=${encodeURIComponent(query)}&page=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('TMDB failed');
  const data = (await res.json()) as { results?: TmdbSearchResult[] };

  return (data.results ?? [])
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 8)
    .map((item) => {
      const isTv = item.media_type === 'tv';
      const dateStr = isTv ? item.first_air_date : item.release_date;
      return {
        id: `tmdb-${item.media_type}-${item.id}`,
        title: (isTv ? item.name : item.title) || 'Senza titolo',
        year: dateStr ? dateStr.slice(0, 4) : undefined,
        type: isTv ? 'tv' : 'movie',
        posterUrl: item.poster_path
          ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
          : '',
        overview: item.overview,
        source: 'tmdb' as const,
      };
    });
}

async function searchTvMaze(query: string): Promise<SearchSuggestion[]> {
  const res = await fetch(
    `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
  );
  if (!res.ok) return [];
  const data = (await res.json()) as TvMazeResult[];
  return data.slice(0, 5).map(({ show }) => ({
    id: `tvmaze-${show.id}`,
    title: show.name,
    year: show.premiered ? show.premiered.slice(0, 4) : undefined,
    type: 'tv' as const,
    posterUrl: show.image?.medium || show.image?.original || '',
    source: 'tvmaze' as const,
  }));
}

async function searchItunesMovies(query: string): Promise<SearchSuggestion[]> {
  const res = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&media=movie&entity=movie&limit=5&country=IT`
  );
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: ItunesMovieResult[] };
  return (data.results ?? []).map((item) => ({
    id: `itunes-${item.trackId}`,
    title: item.trackName,
    year: item.releaseDate ? item.releaseDate.slice(0, 4) : undefined,
    type: 'movie' as const,
    posterUrl: item.artworkUrl100
      ? item.artworkUrl100.replace('100x100bb', '400x400bb')
      : '',
    source: 'itunes' as const,
  }));
}

async function searchOmdb(query: string, apiKey: string): Promise<SearchSuggestion[]> {
  const res = await fetch(
    `https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey)}&s=${encodeURIComponent(
      query
    )}`
  );
  if (!res.ok) return [];
  const data = (await res.json()) as { Search?: OmdbSearchItem[] };
  return (data.Search ?? [])
    .filter((item) => item.Type === 'movie' || item.Type === 'series')
    .slice(0, 8)
    .map((item) => ({
      id: `omdb-${item.imdbID}`,
      title: item.Title,
      year: item.Year?.slice(0, 4),
      type: item.Type === 'series' ? 'tv' : 'movie',
      posterUrl: item.Poster && item.Poster !== 'N/A' ? item.Poster : '',
      source: 'omdb' as const,
    }));
}

export async function searchMediaMultiProvider(
  query: string
): Promise<SearchSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const tmdbKey = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
  const omdbKey = import.meta.env.VITE_OMDB_API_KEY as string | undefined;

  if (tmdbKey) {
    try {
      const results = await searchTmdb(trimmed, tmdbKey);
      if (results.length > 0) return results;
    } catch {
      // Fallback to free providers
    }
  }

  // Free zero-key parallel search (iTunes Movies + TVMaze TV Series)
  const [movies, shows] = await Promise.all([
    searchItunesMovies(trimmed).catch(() => []),
    searchTvMaze(trimmed).catch(() => []),
  ]);

  const combined: SearchSuggestion[] = [];
  const maxLen = Math.max(movies.length, shows.length);
  for (let i = 0; i < maxLen; i++) {
    if (movies[i]) combined.push(movies[i]);
    if (shows[i]) combined.push(shows[i]);
  }

  if (combined.length > 0) return combined.slice(0, 8);

  if (omdbKey) {
    try {
      return await searchOmdb(trimmed, omdbKey);
    } catch {
      return [];
    }
  }

  return [];
}
