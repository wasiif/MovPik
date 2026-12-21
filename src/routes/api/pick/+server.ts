import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { copy, LANGUAGE_OPTIONS } from '../../../lib/copy';
import { buildDiscoverPlan, type DiscoverPlan, type Mood, type PickContext } from '../../../lib/mood';
import { pickThree } from '../../../lib/rank';
import { details, discover } from '../../../lib/server/tmdb';
import type { DiscoverCandidate, MediaType, Result } from '../../../lib/types';

type PickRequest = {
	mood: Mood;
	context: PickContext;
	excludeIds: number[];
	skipFamous: boolean;
	region?: string;
	providerIds?: number[];
};

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: copy.apiErrors.badInput }, { status: 400 });
	}
	if (!isPickRequest(body)) return json({ error: copy.apiErrors.badInput }, { status: 400 });

	const regionUsed = validRegion(body.region) ?? validRegion(request.headers.get('x-vercel-ip-country')) ?? 'US';
	const plan = buildDiscoverPlan(body.mood, body.context);
	let widened = false;
	let candidates = await getCandidates(plan, regionUsed, body.providerIds);
	if (!candidates.ok) return json({ error: copy.apiErrors.tmdbFailure }, { status: 502 });

	let picks = pickThree(candidates.data, plan, {
		excludeIds: body.excludeIds,
		skipFamous: body.skipFamous
	});

	if (picks.length < 3) {
		widened = true;
		const widerPlan = widen(plan);
		candidates = await getCandidates(widerPlan, regionUsed);
		if (!candidates.ok) return json({ error: copy.apiErrors.tmdbFailure }, { status: 502 });
		picks = pickThree(candidates.data, widerPlan, {
			excludeIds: body.excludeIds,
			skipFamous: body.skipFamous
		});
	}

	const headers = body.excludeIds.length === 0 ? { 'cache-control': 'public, s-maxage=60' } : undefined;
	if (picks.length === 0) return json({ empty: true, widened, regionUsed }, { headers });

	const pickedDetails = await Promise.all(picks.map((pick) => details(pick.id, pick.mediaType, regionUsed)));
	if (pickedDetails.some((result) => !result.ok)) {
		return json({ error: copy.apiErrors.tmdbFailure }, { status: 502 });
	}

	const titles = pickedDetails.flatMap((result) => result.ok ? [(() => { const { imdbId, ...title } = result.data; return title; })()] : []);
	return json({
		hero: titles[0],
		backups: titles.slice(1, 3),
		regionUsed,
		widened
	}, { headers });
};

async function getCandidates(
	plan: DiscoverPlan,
	region: string,
	providerIds?: number[]
): Promise<Result<DiscoverCandidate[]>> {
	const requests = await Promise.all(
		plan.mediaTypes.flatMap((mediaType) =>
			[1, 2, 3].map(async (page) => ({
				mediaType,
				result: await discover({ ...plan, mediaTypes: [mediaType] }, region, page, providerIds)
			}))
		)
	);
	const failure = requests.find(({ result }) => !result.ok);
	if (failure && !failure.result.ok) return failure.result;

	const byType: Record<MediaType, DiscoverCandidate[]> = { movie: [], tv: [] };
	for (const { mediaType, result } of requests) {
		if (result.ok) byType[mediaType].push(...result.data.results);
	}
	const seen = new Set<string>();
	for (const mediaType of plan.mediaTypes) {
		byType[mediaType] = byType[mediaType].filter((candidate) => {
			const key = `${candidate.mediaType}:${candidate.id}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		});
	}
	return {
		ok: true,
		data: interleave(plan.mediaTypes, byType)
	};
}

function interleave(types: MediaType[], candidates: Record<MediaType, DiscoverCandidate[]>) {
	if (types.length < 2) return candidates[types[0]] ?? [];
	const [first, second] = types;
	const mixed: DiscoverCandidate[] = [];
	for (let index = 0; index < Math.max(candidates[first].length, candidates[second].length); index += 1) {
		if (candidates[first][index]) mixed.push(candidates[first][index]);
		if (candidates[second][index]) mixed.push(candidates[second][index]);
	}
	return mixed;
}

function widen(plan: DiscoverPlan): DiscoverPlan {
	return {
		...plan,
		runtime: { min: 0, max: plan.runtime.max === null ? null : plan.runtime.max + 20 }
	};
}

function isPickRequest(value: unknown): value is PickRequest {
	if (!isRecord(value) || !isRecord(value.mood) || !isRecord(value.context)) return false;
	const { time, company, intent, type } = value.context;
	const languages = value.context.languages;
	return isMoodName(value.mood.primary)
		&& (value.mood.secondary === undefined || isMoodName(value.mood.secondary))
		&& ['short', 'medium', 'long', 'series'].includes(String(time))
		&& ['solo', 'partner', 'friends', 'family'].includes(String(company))
		&& ['match', 'lift'].includes(String(intent))
		&& ['movie', 'tv', 'either'].includes(String(type))
		&& Array.isArray(languages) && languages.length <= Object.keys(LANGUAGE_OPTIONS).length
		&& languages.every(isLanguage) && new Set(languages).size === languages.length
		&& Array.isArray(value.excludeIds) && value.excludeIds.every(isPositiveInteger)
		&& typeof value.skipFamous === 'boolean'
		&& (value.region === undefined || validRegion(value.region) !== null)
		&& (value.providerIds === undefined ||
			Array.isArray(value.providerIds) && value.providerIds.every(isPositiveInteger));
}

function isMoodName(value: unknown): value is Mood['primary'] {
	return ['cozy', 'heavy', 'hyped', 'tense', 'funny', 'romantic', 'weird'].includes(String(value));
}

function isLanguage(value: unknown): value is string {
	return typeof value === 'string' && Object.hasOwn(LANGUAGE_OPTIONS, value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
	return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function validRegion(value: unknown): string | null {
	return typeof value === 'string' && /^[a-z]{2}$/i.test(value) ? value.toUpperCase() : null;
}
