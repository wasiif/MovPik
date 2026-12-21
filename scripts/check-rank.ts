import { buildDiscoverPlan } from '../src/lib/mood.ts';
import { pickThree } from '../src/lib/rank.ts';
import type { DiscoverCandidate } from '../src/lib/types.ts';

const plan = buildDiscoverPlan(
	{ primary: 'romantic', secondary: 'weird' },
	{ time: 'medium', company: 'solo', intent: 'match', type: 'movie', languages: [] }
);
const genres = plan.genres.movie.map(({ id }) => id);
const candidates: DiscoverCandidate[] = Array.from({ length: 12 }, (_, index) => ({
	id: index + 1,
	mediaType: 'movie',
	genreIds: index % 4 === 0 ? [genres[0], genres[1]] : [genres[index % genres.length]],
	title: `Example title ${index + 1}`,
	year: String(2017 + (index % 9)),
	overview: '',
	posterUrl: null,
	backdropUrl: null,
	rating: 6.8 + (index % 4) * 0.45,
	voteCount: 500 + index * 350,
	popularity: 100 - index * 7
}));

let seed = 0x4d6f7650;
const rng = () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return seed / 0x100000000;
};
const heroCounts = new Map<number, number>();

for (let run = 0; run < 1000; run += 1) {
	const [hero] = pickThree(candidates, plan, { rng, skipFamous: true, currentYear: 2026 });
	if (hero) heroCounts.set(hero.id, (heroCounts.get(hero.id) ?? 0) + 1);
}

for (const candidate of candidates) {
	console.log(`${candidate.title}: ${heroCounts.get(candidate.id) ?? 0}`);
}
