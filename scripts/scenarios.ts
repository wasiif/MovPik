import { buildDiscoverPlan, INDIAN_LANGUAGE_CODES, type Mood, type PickContext } from '../src/lib/mood.ts';
import { pickThree } from '../src/lib/rank.ts';
import type { DiscoverCandidate } from '../src/lib/types.ts';

type Scenario = {
	name: string;
	mood: Mood;
	context: Omit<PickContext, 'languages'> & { languages?: string[] };
	skipFamous?: boolean;
};

type ScenarioCandidate = DiscoverCandidate & { runtimeMinutes: number | null };
const indianLanguages = new Set<string>(INDIAN_LANGUAGE_CODES);

const catalogue: ScenarioCandidate[] = [
	{ id: 1, mediaType: 'movie', title: 'Late Checkout', genreIds: [35, 10749], runtimeMinutes: 94, rating: 7.4, voteCount: 2400, popularity: 82, year: '2022', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 2, mediaType: 'movie', title: 'Small Hours', genreIds: [18, 9648], runtimeMinutes: 112, rating: 7.8, voteCount: 1800, popularity: 48, year: '2021', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 3, mediaType: 'movie', title: 'Sunday Table', genreIds: [10751, 35], runtimeMinutes: 88, rating: 7.1, voteCount: 980, popularity: 31, year: '2020', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 4, mediaType: 'movie', title: 'The Long Way Home', genreIds: [12, 18], runtimeMinutes: 128, rating: 7.6, voteCount: 4200, popularity: 96, year: '2019', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 5, mediaType: 'movie', title: 'Red Exit', genreIds: [53, 80], runtimeMinutes: 101, rating: 7.2, voteCount: 760, popularity: 24, year: '2023', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 6, mediaType: 'movie', title: 'Last Train North', genreIds: [18, 36], runtimeMinutes: 123, rating: 8.0, voteCount: 3500, popularity: 43, year: '2018', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 7, mediaType: 'movie', title: 'Side Street', genreIds: [35, 18], runtimeMinutes: 97, rating: 7.0, voteCount: 1200, popularity: 39, year: '2024', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 8, mediaType: 'movie', title: 'Bright Again', genreIds: [16, 10751], runtimeMinutes: 86, rating: 7.7, voteCount: 2900, popularity: 88, year: '2022', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 9, mediaType: 'movie', title: 'No Signal', genreIds: [878, 53], runtimeMinutes: 109, rating: 7.3, voteCount: 1500, popularity: 58, year: '2025', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 10, mediaType: 'movie', title: 'After the Storm', genreIds: [10749, 18], runtimeMinutes: 105, rating: 7.5, voteCount: 870, popularity: 35, year: '2017', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 11, mediaType: 'movie', title: 'Open Road', genreIds: [28, 12], runtimeMinutes: 118, rating: 6.9, voteCount: 6800, popularity: 170, year: '2021', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 12, mediaType: 'movie', title: 'The Quiet Room', genreIds: [27, 9648], runtimeMinutes: 99, rating: 7.6, voteCount: 1100, popularity: 28, year: '2023', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 13, mediaType: 'tv', title: 'Northbound', genreIds: [18, 9648], runtimeMinutes: 48, rating: 8.1, voteCount: 1900, popularity: 62, year: '2022', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 14, mediaType: 'tv', title: 'Station Eight', genreIds: [10759, 10765], runtimeMinutes: 46, rating: 7.8, voteCount: 2400, popularity: 79, year: '2024', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 15, mediaType: 'tv', title: 'Kitchen Hours', genreIds: [35, 10751], runtimeMinutes: 29, rating: 7.2, voteCount: 900, popularity: 37, year: '2021', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 16, mediaType: 'tv', title: 'Night File', genreIds: [80, 9648], runtimeMinutes: 52, rating: 7.9, voteCount: 3100, popularity: 55, year: '2020', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 17, mediaType: 'tv', title: 'Weekend Friends', genreIds: [35, 18], runtimeMinutes: 25, rating: 7.0, voteCount: 720, popularity: 33, year: '2025', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 18, mediaType: 'tv', title: 'Old City', genreIds: [10768, 18], runtimeMinutes: 57, rating: 8.2, voteCount: 1700, popularity: 42, year: '2019', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 19, mediaType: 'tv', title: 'Paper Moon', genreIds: [16, 10751], runtimeMinutes: 24, rating: 7.6, voteCount: 1050, popularity: 46, year: '2023', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 20, mediaType: 'tv', title: 'Signal Lost', genreIds: [10765, 9648], runtimeMinutes: 50, rating: 7.7, voteCount: 2200, popularity: 67, year: '2021', overview: '', posterUrl: null, backdropUrl: null },
	{ id: 21, mediaType: 'movie', title: 'Red Monsoon', genreIds: [53, 80], runtimeMinutes: 148, rating: 7.7, voteCount: 640, popularity: 44, year: '2022', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ta' },
	{ id: 22, mediaType: 'movie', title: 'Second Bell', genreIds: [35, 18], runtimeMinutes: 156, rating: 7.3, voteCount: 580, popularity: 39, year: '2021', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'hi' },
	{ id: 23, mediaType: 'movie', title: 'River of Smoke', genreIds: [18, 9648], runtimeMinutes: 162, rating: 7.9, voteCount: 730, popularity: 51, year: '2023', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ml' },
	{ id: 24, mediaType: 'movie', title: 'The Last Drum', genreIds: [28, 12], runtimeMinutes: 174, rating: 7.6, voteCount: 810, popularity: 74, year: '2024', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'te' },
	{ id: 25, mediaType: 'movie', title: 'Paper Kite', genreIds: [10751, 35], runtimeMinutes: 142, rating: 7.2, voteCount: 410, popularity: 30, year: '2020', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'bn' },
	{ id: 26, mediaType: 'movie', title: 'City of Rain', genreIds: [18, 36], runtimeMinutes: 151, rating: 7.8, voteCount: 530, popularity: 40, year: '2019', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'mr' },
	{ id: 27, mediaType: 'movie', title: 'Night Bus', genreIds: [53, 80], runtimeMinutes: 139, rating: 7.5, voteCount: 390, popularity: 28, year: '2023', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'kn' },
	{ id: 28, mediaType: 'tv', title: 'The Courtyard', genreIds: [18, 9648], runtimeMinutes: 51, rating: 7.8, voteCount: 670, popularity: 48, year: '2022', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'hi' },
	{ id: 29, mediaType: 'tv', title: 'Coastal Signal', genreIds: [80, 9648], runtimeMinutes: 43, rating: 7.6, voteCount: 360, popularity: 35, year: '2024', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ta' },
	{ id: 30, mediaType: 'movie', title: 'After the Signal', genreIds: [53, 80], runtimeMinutes: 132, rating: 7.4, voteCount: 510, popularity: 37, year: '2021', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ta' },
	{ id: 31, mediaType: 'movie', title: 'Second Bell, Again', genreIds: [35, 18], runtimeMinutes: 144, rating: 7.1, voteCount: 620, popularity: 34, year: '2020', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'hi' },
	{ id: 32, mediaType: 'movie', title: 'Red Hill Road', genreIds: [28, 12], runtimeMinutes: 149, rating: 7.5, voteCount: 480, popularity: 52, year: '2023', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'te' },
	{ id: 33, mediaType: 'movie', title: 'The Borrowed Map', genreIds: [12, 18], runtimeMinutes: 153, rating: 7.3, voteCount: 560, popularity: 41, year: '2022', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'te' },
	{ id: 34, mediaType: 'tv', title: 'Blue Ledger', genreIds: [80, 9648], runtimeMinutes: 47, rating: 7.6, voteCount: 390, popularity: 32, year: '2021', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'kn' },
	{ id: 35, mediaType: 'movie', title: 'The Narrow Bridge', genreIds: [53, 80], runtimeMinutes: 145, rating: 7.4, voteCount: 520, popularity: 36, year: '2022', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'kn' },
	{ id: 36, mediaType: 'tv', title: 'Quiet Verdict', genreIds: [18, 9648], runtimeMinutes: 49, rating: 7.7, voteCount: 440, popularity: 39, year: '2023', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'kn' },
	{ id: 37, mediaType: 'movie', title: 'Paper Kite, Again', genreIds: [10751, 35], runtimeMinutes: 121, rating: 7.0, voteCount: 305, popularity: 29, year: '2019', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'bn' },
	{ id: 38, mediaType: 'tv', title: 'North Window', genreIds: [35, 10751], runtimeMinutes: 31, rating: 7.2, voteCount: 270, popularity: 33, year: '2024', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'bn' },
	{ id: 39, mediaType: 'movie', title: 'City of Rain, Again', genreIds: [18, 36], runtimeMinutes: 158, rating: 7.5, voteCount: 610, popularity: 38, year: '2018', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'mr' },
	{ id: 40, mediaType: 'movie', title: 'A Small Monsoon', genreIds: [18, 10749], runtimeMinutes: 147, rating: 7.3, voteCount: 470, popularity: 31, year: '2021', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'mr' },
	{ id: 41, mediaType: 'movie', title: 'River Turns', genreIds: [18, 9648], runtimeMinutes: 151, rating: 7.7, voteCount: 490, popularity: 43, year: '2024', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ml' },
	{ id: 42, mediaType: 'tv', title: 'Salt Wind', genreIds: [18, 9648], runtimeMinutes: 45, rating: 7.5, voteCount: 350, popularity: 34, year: '2021', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ml' },
	{ id: 43, mediaType: 'movie', title: 'The Third Platform', genreIds: [53, 80], runtimeMinutes: 127, rating: 7.3, voteCount: 240, popularity: 33, year: '2020', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ta' },
	{ id: 44, mediaType: 'movie', title: 'Dust Road', genreIds: [28, 12], runtimeMinutes: 158, rating: 7.2, voteCount: 430, popularity: 38, year: '2019', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'te' },
	{ id: 45, mediaType: 'tv', title: 'Last Report', genreIds: [80, 9648], runtimeMinutes: 42, rating: 7.4, voteCount: 315, popularity: 30, year: '2020', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'kn' },
	{ id: 46, mediaType: 'movie', title: 'The Open Window', genreIds: [10751, 35], runtimeMinutes: 118, rating: 7.1, voteCount: 265, popularity: 26, year: '2022', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'bn' },
	{ id: 47, mediaType: 'movie', title: 'Low Tide', genreIds: [18, 9648], runtimeMinutes: 129, rating: 7.4, voteCount: 325, popularity: 32, year: '2019', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'ml' },
	{ id: 48, mediaType: 'movie', title: 'A Very Short Visit', genreIds: [10751, 35], runtimeMinutes: 109, rating: 7.1, voteCount: 230, popularity: 25, year: '2021', overview: '', posterUrl: null, backdropUrl: null, originalLanguage: 'bn' }
];

const scenarios: Scenario[] = [
	{ name: 'Tired Friday, solo, short, cheer me up', mood: { primary: 'funny' }, context: { time: 'short', company: 'solo', intent: 'lift', type: 'movie' } },
	{ name: 'Date night, light, two hours', mood: { primary: 'romantic' }, context: { time: 'medium', company: 'partner', intent: 'match', type: 'movie' } },
	{ name: 'Rainy Sunday, heavy, all night', mood: { primary: 'heavy' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'either' } },
	{ name: 'Kids are still awake, cozy, family', mood: { primary: 'cozy' }, context: { time: 'short', company: 'family', intent: 'match', type: 'either' } },
	{ name: 'Friends over, loud, no patience', mood: { primary: 'hyped' }, context: { time: 'medium', company: 'friends', intent: 'match', type: 'movie' } },
	{ name: 'Need a proper scare, alone, late', mood: { primary: 'tense' }, context: { time: 'medium', company: 'solo', intent: 'match', type: 'movie' } },
	{ name: 'Blue day, gentle lift, under 90', mood: { primary: 'cozy', secondary: 'funny' }, context: { time: 'short', company: 'solo', intent: 'lift', type: 'either' } },
	{ name: 'Quiet date, no big feelings', mood: { primary: 'romantic', secondary: 'cozy' }, context: { time: 'medium', company: 'partner', intent: 'match', type: 'either' } },
	{ name: 'Restless, want speed, one movie', mood: { primary: 'hyped' }, context: { time: 'medium', company: 'solo', intent: 'match', type: 'movie' } },
	{ name: 'Tense mood, smart mystery', mood: { primary: 'tense', secondary: 'weird' }, context: { time: 'medium', company: 'solo', intent: 'match', type: 'either' } },
	{ name: 'Family night, everyone is picky', mood: { primary: 'cozy' }, context: { time: 'medium', company: 'family', intent: 'lift', type: 'movie' } },
	{ name: 'Partner wants something thoughtful', mood: { primary: 'heavy', secondary: 'romantic' }, context: { time: 'long', company: 'partner', intent: 'match', type: 'movie' } },
	{ name: 'Big energy, short attention span', mood: { primary: 'hyped', secondary: 'funny' }, context: { time: 'short', company: 'friends', intent: 'match', type: 'either' } },
	{ name: 'A dark little series, please', mood: { primary: 'tense' }, context: { time: 'series', company: 'solo', intent: 'match', type: 'tv' } },
	{ name: 'Comfort viewing, nothing grim', mood: { primary: 'cozy' }, context: { time: 'long', company: 'solo', intent: 'lift', type: 'either' } },
	{ name: 'Two hours, serious but not bleak', mood: { primary: 'heavy', secondary: 'romantic' }, context: { time: 'medium', company: 'partner', intent: 'lift', type: 'movie' } },
	{ name: 'Sunday chores done, adventure wanted', mood: { primary: 'hyped' }, context: { time: 'long', company: 'friends', intent: 'match', type: 'movie' } },
	{ name: 'A low-key show for dinner', mood: { primary: 'cozy' }, context: { time: 'series', company: 'family', intent: 'match', type: 'tv' } },
	{ name: 'Need suspense, not gore', mood: { primary: 'tense', secondary: 'weird' }, context: { time: 'medium', company: 'partner', intent: 'match', type: 'movie' } },
	{ name: 'Cheer up the whole room', mood: { primary: 'funny' }, context: { time: 'medium', company: 'friends', intent: 'lift', type: 'either' } },
	{ name: 'Solo, curious, room for a slow burn', mood: { primary: 'weird', secondary: 'heavy' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'either' } },
	{ name: 'Kids asleep, grown-up animation', mood: { primary: 'weird', secondary: 'cozy' }, context: { time: 'medium', company: 'partner', intent: 'match', type: 'movie' } },
	{ name: 'Friends want action, I want a plot', mood: { primary: 'hyped', secondary: 'weird' }, context: { time: 'medium', company: 'friends', intent: 'match', type: 'either' } },
	{ name: 'Creepy series, but not too long', mood: { primary: 'tense' }, context: { time: 'series', company: 'solo', intent: 'match', type: 'tv' } },
	{ name: 'A soft landing after a rough week', mood: { primary: 'cozy' }, context: { time: 'short', company: 'solo', intent: 'lift', type: 'either' } },
	{ name: 'History with a pulse', mood: { primary: 'heavy', secondary: 'hyped' }, context: { time: 'long', company: 'partner', intent: 'match', type: 'either' } },
	{ name: 'Date night, skip the obvious', mood: { primary: 'romantic' }, context: { time: 'medium', company: 'partner', intent: 'match', type: 'either' }, skipFamous: true },
	{ name: 'A fast comedy before bed', mood: { primary: 'funny' }, context: { time: 'short', company: 'friends', intent: 'lift', type: 'either' } },
	{ name: 'Tense, cerebral, staying in', mood: { primary: 'weird', secondary: 'tense' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'either' } },
	{ name: 'Family has one episode left in them', mood: { primary: 'cozy' }, context: { time: 'series', company: 'family', intent: 'lift', type: 'tv' } },
	{ name: 'Friday night, Tamil, thriller, friends', mood: { primary: 'tense' }, context: { time: 'long', company: 'friends', intent: 'match', type: 'movie', languages: ['ta'] } },
	{ name: 'Family evening, Hindi, light', mood: { primary: 'cozy' }, context: { time: 'medium', company: 'family', intent: 'lift', type: 'either', languages: ['hi'] } },
	{ name: 'Malayalam mystery, solo, patient', mood: { primary: 'weird' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'movie', languages: ['ml'] } },
	{ name: 'Telugu action, loud room', mood: { primary: 'hyped' }, context: { time: 'medium', company: 'friends', intent: 'match', type: 'movie', languages: ['te'] } },
	{ name: 'Kannada crime series, one episode first', mood: { primary: 'tense' }, context: { time: 'series', company: 'solo', intent: 'match', type: 'tv', languages: ['kn'] } },
	{ name: 'Bengali family comedy, early finish', mood: { primary: 'funny', secondary: 'cozy' }, context: { time: 'short', company: 'family', intent: 'lift', type: 'movie', languages: ['bn'] } },
	{ name: 'Marathi drama, two hours', mood: { primary: 'heavy', secondary: 'romantic' }, context: { time: 'medium', company: 'partner', intent: 'match', type: 'movie', languages: ['mr'] } },
	{ name: 'Hindi and English, cheer us up', mood: { primary: 'funny' }, context: { time: 'medium', company: 'friends', intent: 'lift', type: 'either', languages: ['hi', 'en'] } },
	{ name: 'Tamil and Telugu action, skip the famous ones', mood: { primary: 'hyped' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'either', languages: ['ta', 'te'] }, skipFamous: true },
	{ name: 'Any Indian language, heavy Sunday', mood: { primary: 'heavy' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'either', languages: ['hi', 'ta', 'te', 'ml', 'kn', 'bn', 'mr'] } }
];

function seededRng(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state * 1664525 + 1013904223) >>> 0;
		return state / 0x100000000;
	};
}

for (const [index, scenario] of scenarios.entries()) {
	const plan = buildDiscoverPlan(scenario.mood, { ...scenario.context, languages: scenario.context.languages ?? [] });
	const candidates = catalogue.filter((candidate) =>
		plan.mediaTypes.includes(candidate.mediaType)
		&& (plan.languages.length === 0 || plan.languages.includes(candidate.originalLanguage ?? 'en'))
		&& candidate.voteCount >= (candidate.originalLanguage !== undefined
			&& indianLanguages.has(candidate.originalLanguage) && candidate.originalLanguage !== 'hi' ? 120 : 500)
		&& (plan.runtime.max === null
			|| candidate.runtimeMinutes === null
			|| candidate.runtimeMinutes <= plan.runtime.max - (
				plan.languages.some((language) => indianLanguages.has(language))
				&& !indianLanguages.has(candidate.originalLanguage ?? 'en')
					? 30
					: 0
			))
	);
	const picks = pickThree(candidates, plan, {
		skipFamous: scenario.skipFamous,
		currentYear: 2026,
		rng: seededRng(index + 1)
	});

	console.log(`\n${String(index + 1).padStart(2, '0')}. ${scenario.name}`);
	console.log(`   genres: ${plan.genres[plan.mediaTypes[0]].map(({ name }) => name).join(', ') || 'none'}`);
	console.log(`   languages: ${plan.languages.length ? plan.languages.join(', ') : 'any'}`);
	console.log(`   picks: ${picks.map(({ title, mediaType }) => `${title} (${mediaType})`).join(' / ') || 'no candidates in sample catalogue'}`);
}
