import { TMDB_API_KEY, TMDB_API_READ_ACCESS_KEY } from '$app/env/private';
import { copy } from '../copy';
import { INDIAN_LANGUAGE_CODES, type DiscoverPlan } from '../mood';
import type {
	DiscoverCandidate,
	DiscoverResults,
	MediaType,
	Result,
	TitleDetails,
	TmdbDiscoverResponse,
	TmdbDetailsResponse
} from '../types';

const API_URL = 'https://api.themoviedb.org/3';
const IMAGE_URL = 'https://image.tmdb.org/t/p';
const TMDB_KEY = TMDB_API_KEY?.trim() ?? '';
const TMDB_TOKEN = TMDB_API_READ_ACCESS_KEY?.trim() ?? '';
// TMDB requires its attribution notice to appear with API-powered content.

export async function discover(
	plan: DiscoverPlan,
	region: string,
	page: number,
	providers?: number[]
): Promise<Result<DiscoverResults>> {
	const indianLanguages = new Set<string>(INDIAN_LANGUAGE_CODES);
	const lowVoteLanguages = plan.languages.filter((language) => indianLanguages.has(language) && language !== 'hi');
	const hindiLanguages = plan.languages.filter((language) => language === 'hi');
	const standardLanguages = plan.languages.filter((language) =>
		!indianLanguages.has(language) && !lowVoteLanguages.includes(language)
	);
	const languageGroups = plan.languages.length === 0
		? [{ languages: [], voteCountFloor: 500 }]
		: [
			...(standardLanguages.length ? [{ languages: standardLanguages, voteCountFloor: 500 }] : []),
			...(hindiLanguages.length ? [{ languages: hindiLanguages, voteCountFloor: 500 }] : []),
			...(lowVoteLanguages.length ? [{ languages: lowVoteLanguages, voteCountFloor: 120 }] : [])
		];
	const requests = await Promise.all(
		plan.mediaTypes.flatMap((mediaType) => languageGroups.map(async (group) => {
			const query = new URLSearchParams({
				page: String(page),
				sort_by: plan.sort,
				'vote_count.gte': String(group.voteCountFloor),
				'vote_average.gte': String(plan.voteAverageFloor),
				watch_region: region.toUpperCase()
			});
			const genres = plan.genres[mediaType].map(({ id }) => id);
			if (genres.length) query.set('with_genres', genres.join('|'));
			if (group.languages.length) query.set('with_original_language', group.languages.join('|'));
			if (plan.runtime.min > 0) query.set('with_runtime.gte', String(plan.runtime.min));
			const groupIsIndian = group.languages.some((language) => indianLanguages.has(language));
			const planHasIndian = plan.languages.some((language) => indianLanguages.has(language));
			const runtimeMax = plan.runtime.max !== null && planHasIndian && !groupIsIndian
				? plan.runtime.max - 30
				: plan.runtime.max;
			if (runtimeMax !== null) query.set('with_runtime.lte', String(runtimeMax));
			if (providers?.length) {
				query.set('with_watch_providers', providers.join('|'));
				query.set('watch_region', region.toUpperCase());
			}
			return {
				mediaType,
				result: await tmdb(`/discover/${mediaType}`, query, isDiscoverResponse)
			};
		}))
	);
	const failed = requests.find(({ result }) => !result.ok);
	if (failed && !failed.result.ok) return failed.result;

	const unique = new Map<string, DiscoverCandidate>();
	for (const { mediaType, result } of requests) {
		if (!result.ok) continue;
		for (const item of result.data.results) {
			const candidate = mapCandidate(item, mediaType);
			unique.set(`${mediaType}:${candidate.id}`, candidate);
		}
	}
	return {
		ok: true,
		data: {
			page,
			totalPages: Math.max(0, ...requests.flatMap(({ result }) => result.ok ? [result.data.total_pages] : [])),
			results: [...unique.values()]
		}
	};
}

export async function details(
	id: number,
	type: MediaType,
	region: string
): Promise<Result<TmdbTitleDetails>> {
	const query = new URLSearchParams({ append_to_response: 'videos,watch/providers,credits,external_ids' });
	const response = await tmdb<TmdbDetailsResponse>(`/${type}/${id}`, query, isDetailsResponse);
	if (!response.ok) return response;
	const item = response.data;
	const regionProviders = item['watch/providers']?.results[region.toUpperCase()];
	const director = item.credits?.crew.find((person) => person.job === 'Director')?.name;
	const creator = item.created_by?.map((person) => person.name).filter(Boolean).join(', ');
	const trailer = item.videos?.results
		.filter((video) => video.site === 'YouTube' && video.type === 'Trailer')
		.sort((a, b) => Number(Boolean(b.official)) - Number(Boolean(a.official)))[0];
	const date = type === 'movie' ? item.release_date : item.first_air_date;

	return {
		ok: true,
		data: {
			id,
			mediaType: type,
			title: item.title ?? item.name ?? '',
			originalLanguage: item.original_language,
			genres: item.genres?.map((genre) => genre.name) ?? [],
			year: date?.slice(0, 4) || null,
			runtime: type === 'movie' ? item.runtime ?? null : null,
			episodeRuntime: type === 'tv' ? item.episode_run_time?.[0] ?? null : null,
			seasons: type === 'tv' ? item.number_of_seasons ?? null : null,
			overview: item.overview ?? '',
			backdropUrl: item.backdrop_path ? `${IMAGE_URL}/w1280${item.backdrop_path}` : null,
			posterUrl: item.poster_path ? `${IMAGE_URL}/w500${item.poster_path}` : null,
			trailerKey: trailer?.key ?? null,
			directorOrCreator: type === 'movie' ? director ?? null : creator || null,
			cast: (item.credits?.cast ?? []).slice(0, 3).map((person) => ({
				name: person.name,
				character: person.character,
				profileUrl: person.profile_path ? `${IMAGE_URL}/w185${person.profile_path}` : null
			})),
			rating: item.vote_average,
			voteCount: item.vote_count,
			providers: (regionProviders?.flatrate ?? []).map((provider) => ({
				name: provider.provider_name,
				logoUrl: provider.logo_path ? `${IMAGE_URL}/w92${provider.logo_path}` : null,
				link: regionProviders?.link ?? null
			})),
			rentBuyLink: (regionProviders?.rent?.length || regionProviders?.buy?.length)
				? regionProviders.link ?? null
				: null,
			imdbId: item.external_ids?.imdb_id ?? null
		}
	};
}

export type TmdbTitleDetails = TitleDetails & { imdbId: string | null };

export async function tmdb<T>(
	path: string,
	params: URLSearchParams,
	isValid: (value: unknown) => value is T
): Promise<Result<T>> {
	if (!TMDB_KEY && !TMDB_TOKEN) {
		return { ok: false, status: 500, message: copy.tmdbErrors.configuration };
	}

	let response: Response;
	try {
		const url = new URL(`${API_URL}${path}`);
		params.forEach((value, key) => url.searchParams.set(key, value));
		const headers: Record<string, string> = { Accept: 'application/json' };
		if (TMDB_KEY && /^[a-f\d]{32}$/i.test(TMDB_KEY)) {
			url.searchParams.set('api_key', TMDB_KEY);
		} else if (TMDB_TOKEN) {
			headers.Authorization = `Bearer ${TMDB_TOKEN}`;
		} else {
			headers.Authorization = `Bearer ${TMDB_KEY}`;
		}
		response = await fetch(url, {
			headers,
			signal: AbortSignal.timeout(12_000)
		});
	} catch {
		return { ok: false, status: 502, message: copy.tmdbErrors.network };
	}

	if (!response.ok) {
		return { ok: false, status: response.status, message: copy.tmdbErrors.http };
	}
	try {
		const payload: unknown = await response.json();
		if (!isValid(payload)) {
			return { ok: false, status: 502, message: copy.tmdbErrors.invalidResponse };
		}
		return { ok: true, data: payload };
	} catch {
		return { ok: false, status: 502, message: copy.tmdbErrors.invalidResponse };
	}
}

export async function checkTmdbKey(): Promise<Result<unknown>> {
	return tmdb('/configuration', new URLSearchParams(), isRecord);
}

export async function watchProviders(
	type: MediaType,
	region: string
): Promise<Result<TmdbWatchProvidersResponse>> {
	const query = new URLSearchParams({ watch_region: region.toUpperCase() });
	return tmdb(`/watch/providers/${type}`, query, isWatchProvidersResponse);
}

type TmdbWatchProvidersResponse = {
	results: { provider_id: number; provider_name: string }[];
};

function isWatchProvidersResponse(value: unknown): value is TmdbWatchProvidersResponse {
	return isRecord(value) && Array.isArray(value.results)
		&& value.results.every((provider) => isRecord(provider)
			&& Number.isSafeInteger(provider.provider_id)
			&& typeof provider.provider_name === 'string');
}

function isDiscoverResponse(value: unknown): value is TmdbDiscoverResponse {
	if (!isRecord(value) || typeof value.page !== 'number' || typeof value.total_pages !== 'number') return false;
	return Array.isArray(value.results) && value.results.every(isDiscoverItem);
}

function isDetailsResponse(value: unknown): value is TmdbDetailsResponse {
	if (!isRecord(value) || !isDiscoverItem(value)) return false;
	const response = value as TmdbDetailsResponse;
	if (response.external_ids !== undefined
		&& (!isRecord(response.external_ids)
			|| response.external_ids.imdb_id !== undefined
				&& response.external_ids.imdb_id !== null
				&& typeof response.external_ids.imdb_id !== 'string')) return false;
	if (response.runtime !== undefined && response.runtime !== null && typeof response.runtime !== 'number') return false;
	if (response.number_of_seasons !== undefined && typeof response.number_of_seasons !== 'number') return false;
	if (response.episode_run_time !== undefined &&
		(!Array.isArray(response.episode_run_time) || !response.episode_run_time.every((runtime) => typeof runtime === 'number'))) return false;
	if (response.created_by !== undefined &&
		(!Array.isArray(response.created_by) || !response.created_by.every((person) => isRecord(person) && typeof person.name === 'string'))) return false;
	if (response.videos !== undefined &&
		(!isRecord(response.videos) || !Array.isArray(response.videos.results) ||
			!response.videos.results.every((video) => isRecord(video) &&
				typeof video.key === 'string' && typeof video.site === 'string' && typeof video.type === 'string'))) return false;
	if (response.credits !== undefined &&
		(!isRecord(response.credits) || !Array.isArray(response.credits.cast) || !Array.isArray(response.credits.crew) ||
			!response.credits.cast.every((person) => isRecord(person) && typeof person.name === 'string' &&
				typeof person.character === 'string' && (person.profile_path === null || typeof person.profile_path === 'string')) ||
			!response.credits.crew.every((person) => isRecord(person) && typeof person.name === 'string' &&
				typeof person.job === 'string'))) return false;
	if (response.genres !== undefined &&
		(!Array.isArray(response.genres) || !response.genres.every((genre) =>
			isRecord(genre) && typeof genre.id === 'number' && typeof genre.name === 'string'))) return false;
	const providers = response['watch/providers'];
	if (providers !== undefined) {
		if (!isRecord(providers) || !isRecord(providers.results)) return false;
		for (const result of Object.values(providers.results)) {
			if (!isRecord(result)) return false;
			if (result.link !== undefined && typeof result.link !== 'string') return false;
			if (result.flatrate !== undefined &&
				(!Array.isArray(result.flatrate) || !result.flatrate.every((provider) =>
					isRecord(provider) && typeof provider.provider_name === 'string' &&
					(provider.logo_path === null || typeof provider.logo_path === 'string')))) return false;
			for (const type of ['rent', 'buy'] as const) {
				if (result[type] !== undefined &&
					(!Array.isArray(result[type]) || !result[type].every((provider) =>
						isRecord(provider) && typeof provider.provider_name === 'string' &&
						(provider.logo_path === null || typeof provider.logo_path === 'string')))) return false;
			}
		}
	}
	return true;
}

function isDiscoverItem(value: unknown): value is TmdbDiscoverResponse['results'][number] {
	return isRecord(value)
		&& typeof value.id === 'number'
		&& typeof value.overview === 'string'
		&& (value.poster_path === null || typeof value.poster_path === 'string')
		&& (value.backdrop_path === null || typeof value.backdrop_path === 'string')
		&& typeof value.vote_average === 'number'
		&& typeof value.vote_count === 'number'
		&& typeof value.original_language === 'string'
		&& (value.genre_ids === undefined || Array.isArray(value.genre_ids) && value.genre_ids.every((id) => typeof id === 'number'))
		&& (value.popularity === undefined || typeof value.popularity === 'number');
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function mapCandidate(item: TmdbDiscoverResponse['results'][number], mediaType: MediaType): DiscoverCandidate {
	const date = mediaType === 'movie' ? item.release_date : item.first_air_date;
	return {
		id: item.id,
		mediaType,
		genreIds: item.genre_ids ?? [],
		originalLanguage: item.original_language,
		title: item.title ?? item.name ?? '',
		year: date?.slice(0, 4) || null,
		overview: item.overview,
		posterUrl: item.poster_path ? `${IMAGE_URL}/w500${item.poster_path}` : null,
		backdropUrl: item.backdrop_path ? `${IMAGE_URL}/w1280${item.backdrop_path}` : null,
		rating: item.vote_average,
		voteCount: item.vote_count,
		popularity: item.popularity ?? 0
	};
}
