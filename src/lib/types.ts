export type MediaType = 'movie' | 'tv';

export type Result<T> =
	| { ok: true; data: T }
	| { ok: false; status: number; message: string };

export type DiscoverCandidate = {
	id: number;
	mediaType: MediaType;
	originalLanguage?: string;
	genreIds: number[];
	title: string;
	year: string | null;
	overview: string;
	posterUrl: string | null;
	backdropUrl: string | null;
	rating: number;
	voteCount: number;
	popularity: number;
};

export type DiscoverResults = {
	page: number;
	totalPages: number;
	results: DiscoverCandidate[];
};

export type CastMember = {
	name: string;
	character: string;
	profileUrl: string | null;
};

export type WatchProvider = {
	name: string;
	logoUrl: string | null;
	link: string | null;
};

export type TitleDetails = {
	id: number;
	mediaType: MediaType;
	title: string;
	originalLanguage: string;
	genres: string[];
	year: string | null;
	runtime: number | null;
	episodeRuntime: number | null;
	seasons: number | null;
	overview: string;
	backdropUrl: string | null;
	posterUrl: string | null;
	trailerKey: string | null;
	directorOrCreator: string | null;
	cast: CastMember[];
	rating: number;
	voteCount: number;
	providers: WatchProvider[];
	rentBuyLink: string | null;
}

export type TmdbDiscoverResponse = {
	page: number;
	total_pages: number;
	results: TmdbDiscoverItem[];
};

export type TmdbDiscoverItem = {
	id: number;
	title?: string;
	name?: string;
	release_date?: string;
	first_air_date?: string;
	original_language: string;
	overview: string;
	poster_path: string | null;
	backdrop_path: string | null;
	vote_average: number;
	vote_count: number;
	genre_ids?: number[];
	popularity?: number;
};

export type TmdbDetailsResponse = TmdbDiscoverItem & {
	external_ids?: { imdb_id?: string | null };
	genres?: { id: number; name: string }[];
	runtime?: number | null;
	episode_run_time?: number[];
	number_of_seasons?: number;
	created_by?: { name: string }[];
	videos?: { results: { key: string; site: string; type: string; official?: boolean }[] };
	credits?: {
		cast: { name: string; character: string; profile_path: string | null }[];
		crew: { name: string; job: string }[];
	};
	'watch/providers'?: {
		results: Record<
			string,
			{
				link?: string;
				flatrate?: { provider_name: string; logo_path: string | null }[];
				rent?: { provider_name: string; logo_path: string | null }[];
				buy?: { provider_name: string; logo_path: string | null }[];
			}
		>;
	};
};
