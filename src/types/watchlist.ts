export type MediaType = 'movie' | 'tv';
export type WatchStatus = 'to_watch' | 'watching' | 'watched' | 'proposed';

export interface SubMediaItem {
  id: string;
  title: string;
  year?: string;
  watched: boolean;
}

export interface MediaItem {
  id: string;
  title: string;
  year?: string;
  type: MediaType;
  posterUrl: string;
  status: WatchStatus;
  season?: number;
  episode?: number;
  note?: string;
  subItems?: SubMediaItem[];
  addedBy: 'carlo' | 'giulia';
  createdAt: number;
}

export interface SearchSuggestion {
  id: string;
  title: string;
  year?: string;
  type: MediaType;
  posterUrl: string;
  overview?: string;
  source: 'tmdb' | 'tvmaze' | 'itunes' | 'omdb';
}
