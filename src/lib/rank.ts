import type { DiscoverPlan } from './mood';
import type { DiscoverCandidate } from './types';

export type PickOptions = {
	excludeIds?: readonly number[];
	skipFamous?: boolean;
	rng?: () => number;
	currentYear?: number;
};

const PRIOR_MEAN = 6.5;
const PRIOR_VOTES = 500;

// Genre alignment is the main signal, with planned genre weights retaining their importance.
export function genreOverlapScore(candidate: DiscoverCandidate, plan: DiscoverPlan): number {
	const weights = plan.genres[candidate.mediaType];
	const totalWeight = weights.reduce((sum, genre) => sum + genre.weight, 0);
	if (totalWeight <= 0) return 0;
	return weights.reduce(
		(score, genre) => score + (candidate.genreIds.includes(genre.id) ? genre.weight : 0),
		0
	) / totalWeight;
}

// The prior stops a handful of votes from making an obscure title look definitive.
export function bayesianRating(candidate: DiscoverCandidate): number {
	return (candidate.voteCount / (candidate.voteCount + PRIOR_VOTES)) * candidate.rating
		+ (PRIOR_VOTES / (candidate.voteCount + PRIOR_VOTES)) * PRIOR_MEAN;
}

// A light discount prevents the most ubiquitous titles from crowding out everything else.
export function popularityBalance(
	candidate: DiscoverCandidate,
	candidates: readonly DiscoverCandidate[],
	skipFamous = false
): number {
	if (!skipFamous || candidates.length < 2) return 1;
	const sorted = [...candidates].sort((a, b) => b.popularity - a.popularity);
	const topBandSize = Math.max(1, Math.ceil(sorted.length * 0.1));
	return sorted.slice(0, topBandSize).some((item) => item.id === candidate.id) ? 0.85 : 1;
}

// Recent releases get a small nudge without making age the point of the recommendation.
export function recencyNudge(candidate: DiscoverCandidate, currentYear: number): number {
	const year = candidate.year ? Number(candidate.year.slice(0, 4)) : NaN;
	return Number.isFinite(year) && currentYear - year >= 0 && currentYear - year < 5 ? 1.05 : 1;
}

export function pickThree(
	candidates: readonly DiscoverCandidate[],
	plan: DiscoverPlan,
	opts: PickOptions = {}
): DiscoverCandidate[] {
	const excluded = new Set(opts.excludeIds ?? []);
	const eligible = candidates.filter((candidate) => !excluded.has(candidate.id));
	const scored = eligible.map((candidate) => ({
		candidate,
		score: genreOverlapScore(candidate, plan)
			* bayesianRating(candidate)
			* popularityBalance(candidate, eligible, opts.skipFamous)
			* recencyNudge(candidate, opts.currentYear ?? new Date().getFullYear())
	}));
	const shortlist = scored.sort((a, b) => b.score - a.score).slice(0, 8);
	const rng = opts.rng ?? Math.random;
	const picks: DiscoverCandidate[] = [];

	while (shortlist.length && picks.length < 3) {
		const total = shortlist.reduce((sum, item) => sum + Math.max(0, item.score), 0);
		let threshold = rng() * (total || shortlist.length);
		let chosen = shortlist.length - 1;
		for (let index = 0; index < shortlist.length; index += 1) {
			threshold -= total ? Math.max(0, shortlist[index].score) : 1;
			if (threshold < 0) {
				chosen = index;
				break;
			}
		}
		picks.push(shortlist.splice(chosen, 1)[0].candidate);
	}
	return picks;
}
