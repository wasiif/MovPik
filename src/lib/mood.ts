export type MoodName = 'cozy' | 'heavy' | 'hyped' | 'tense' | 'funny' | 'romantic' | 'weird';
export type Mood = { primary: MoodName; secondary?: MoodName };
export type PickContext = {
	time: 'short' | 'medium' | 'long' | 'series';
	company: 'solo' | 'partner' | 'friends' | 'family';
	intent: 'match' | 'lift';
	type: 'movie' | 'tv' | 'either';
	languages: string[];
};
export type GenreWeight = { id: number; name: string; weight: number };
export type DiscoverPlan = {
	genres: { movie: GenreWeight[]; tv: GenreWeight[] };
	runtime: { min: number; max: number | null };
	languages: string[];
	voteCountFloor: 500;
	voteAverageFloor: 6.5;
	sort: 'vote_average.desc' | 'popularity.desc';
	mediaTypes: ('movie' | 'tv')[];
};
type Zone = 'cozy' | 'heavy' | 'hyped' | 'tense';
type Genre = { name: string; weight: number; movie: number; tv: number };

// Keep movie and TV genre IDs paired; TV uses different IDs for several genres.
const moodGenres: Record<MoodName, Genre[]> = {
	cozy: [
		{ name: 'Comedy', weight: 1, movie: 35, tv: 35 },
		{ name: 'Romance', weight: 0.85, movie: 10749, tv: 18 },
		{ name: 'Family', weight: 0.75, movie: 10751, tv: 10751 },
		{ name: 'Animation', weight: 0.65, movie: 16, tv: 16 },
		{ name: 'Music', weight: 0.3, movie: 10402, tv: 10402 }
	],
	heavy: [
		{ name: 'Drama', weight: 1, movie: 18, tv: 18 },
		{ name: 'Mystery', weight: 0.85, movie: 9648, tv: 9648 },
		{ name: 'History', weight: 0.7, movie: 36, tv: 10768 }
	],
	hyped: [
		{ name: 'Action', weight: 1, movie: 28, tv: 10759 },
		{ name: 'Adventure', weight: 0.9, movie: 12, tv: 10759 },
		{ name: 'Comedy', weight: 0.65, movie: 35, tv: 35 },
		{ name: 'Sci-Fi', weight: 0.75, movie: 878, tv: 10765 },
		{ name: 'Music', weight: 0.3, movie: 10402, tv: 10402 }
	],
	tense: [
		{ name: 'Thriller', weight: 1, movie: 53, tv: 80 },
		{ name: 'Horror', weight: 0.9, movie: 27, tv: 10765 },
		{ name: 'Crime', weight: 0.8, movie: 80, tv: 80 },
		{ name: 'Sci-Fi', weight: 0.65, movie: 878, tv: 10765 }
	],
	funny: [
		{ name: 'Comedy', weight: 1, movie: 35, tv: 35 },
		{ name: 'Adventure', weight: 0.55, movie: 12, tv: 10759 },
		{ name: 'Animation', weight: 0.4, movie: 16, tv: 16 },
		{ name: 'Music', weight: 0.3, movie: 10402, tv: 10402 }
	],
	romantic: [
		{ name: 'Romance', weight: 1, movie: 10749, tv: 18 },
		{ name: 'Drama', weight: 0.6, movie: 18, tv: 18 },
		{ name: 'Comedy', weight: 0.4, movie: 35, tv: 35 }
	],
	weird: [
		{ name: 'Fantasy', weight: 1, movie: 14, tv: 10765 },
		{ name: 'Sci-Fi', weight: 0.8, movie: 878, tv: 10765 },
		{ name: 'Mystery', weight: 0.65, movie: 9648, tv: 9648 },
		{ name: 'Animation', weight: 0.5, movie: 16, tv: 16 }
	]
};

const baseZone: Record<MoodName, Zone> = {
	cozy: 'cozy', heavy: 'heavy', hyped: 'hyped', tense: 'tense',
	funny: 'hyped', romantic: 'cozy', weird: 'tense'
};

function moodWeights(mood: Mood): Record<MoodName, number> {
	const weights = Object.fromEntries(
		(['cozy', 'heavy', 'hyped', 'tense', 'funny', 'romantic', 'weird'] as const).map((name) => [name, 0])
	) as Record<MoodName, number>;
	if (mood.secondary && mood.secondary !== mood.primary) {
		weights[mood.primary] = 0.7;
		weights[mood.secondary] = 0.3;
	} else {
		weights[mood.primary] = 1;
	}
	return weights;
}

export function getZoneWeights(mood: Mood): Record<Zone, number> {
	const result: Record<Zone, number> = { cozy: 0, heavy: 0, hyped: 0, tense: 0 };
	for (const [name, weight] of Object.entries(moodWeights(mood)) as [MoodName, number][]) {
		result[baseZone[name]] += weight;
	}
	return result;
}

export const INDIAN_LANGUAGE_CODES = ['hi', 'ta', 'te', 'ml', 'kn', 'bn', 'mr'] as const;
const indianLanguages = new Set<string>(INDIAN_LANGUAGE_CODES);

export function getRuntimeLimit(time: PickContext['time'], languages: readonly string[] = []): number | null {
	const extra = languages.some((language) => indianLanguages.has(language)) ? 30 : 0;
	if (time === 'short') return 95 + extra;
	if (time === 'medium') return 130 + extra;
	return null;
}

export function buildDiscoverPlan(mood: Mood, context: PickContext): DiscoverPlan {
	const weights = moodWeights(mood);
	if (context.intent === 'lift') {
		for (const name of Object.keys(weights) as MoodName[]) {
			const isDark = name === 'heavy' || name === 'tense' || name === 'weird';
			if (!isDark || weights[name] === 0) continue;
			const shifted = weights[name] * 0.35;
			weights[name] -= shifted;
			const brighter = name === 'heavy' ? 'cozy' : 'funny';
			weights[brighter] += shifted;
		}
	}
	const movieNudges = contextNudges(context.company, 'movie');
	const tvNudges = contextNudges(context.company, 'tv');
	const makeGenres = (media: 'movie' | 'tv', nudges: Map<number, number>) => {
		const combined = new Map<number, GenreWeight>();
		for (const [name, moodWeight] of Object.entries(weights) as [MoodName, number][]) {
			for (const genre of moodGenres[name]) {
				const id = genre[media];
				if (context.intent === 'lift' && genre.name === 'Horror') continue;
				if (context.company === 'family' && genre.name === 'Horror') continue;
				const existing = combined.get(id);
				const weight = genre.weight * moodWeight;
				if (existing) existing.weight += weight;
				else combined.set(id, { id, name: media === 'tv' ? tvName(id) : genre.name, weight });
			}
		}
		for (const [id, weight] of nudges) {
			const existing = combined.get(id);
			if (existing) existing.weight += weight;
			else combined.set(id, { id, name: media === 'tv' ? tvName(id) : movieName(id), weight });
		}
		return [...combined.values()].sort((a, b) => b.weight - a.weight || a.id - b.id).slice(0, 3);
	};

	return {
		genres: { movie: makeGenres('movie', movieNudges), tv: makeGenres('tv', tvNudges) },
		runtime: { min: 0, max: getRuntimeLimit(context.time, context.languages) },
		languages: [...context.languages],
		voteCountFloor: 500,
		voteAverageFloor: 6.5,
		sort: weights.hyped + weights.tense + weights.funny + weights.weird >= 0.58
			? 'popularity.desc'
			: 'vote_average.desc',
		mediaTypes: context.type === 'either' ? ['movie', 'tv'] : [context.type]
	};
}

function contextNudges(company: PickContext['company'], media: 'movie' | 'tv') {
	const result = new Map<number, number>();
	const add = (movieId: number, tvId: number, weight: number) => {
		const id = media === 'movie' ? movieId : tvId;
		result.set(id, (result.get(id) ?? 0) + weight);
	};
	if (company === 'family') { add(10751, 10751, 0.55); add(16, 16, 0.4); }
	if (company === 'partner') { add(10749, 18, 0.35); add(35, 35, 0.25); add(53, 80, 0.2); }
	if (company === 'solo') { add(9648, 9648, 0.3); add(878, 10765, 0.3); }
	return result;
}

function movieName(id: number) {
	return ({ 14: 'Fantasy', 18: 'Drama', 35: 'Comedy', 10402: 'Music', 10749: 'Romance', 10751: 'Family', 16: 'Animation', 9648: 'Mystery', 878: 'Sci-Fi' } as Record<number, string>)[id] ?? 'Genre';
}

function tvName(id: number) {
	return ({ 18: 'Drama', 35: 'Comedy', 80: 'Crime', 9648: 'Mystery', 10751: 'Family', 16: 'Animation', 10402: 'Music', 10759: 'Action & Adventure', 10765: 'Sci-Fi & Fantasy', 10768: 'War & Politics' } as Record<number, string>)[id] ?? 'Genre';
}

/*
 * Sanity-check inputs are printed by scripts/print-mood-plans.ts.
 * The secondary mood contributes 30%; the primary contributes 70%.
 */
