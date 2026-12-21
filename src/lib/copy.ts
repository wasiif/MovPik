export type Zone = 'cozy' | 'heavy' | 'hyped' | 'tense';
export type PaletteMood = Zone | 'funny' | 'romantic' | 'weird';
export type ErrorKind = 'network' | 'api' | 'rateLimit' | 'badInput';
export type ReasonMovie = {
	runtime?: number | null;
	episodeRuntime?: number | null;
	seasons?: number | null;
	genres?: readonly string[];
	genre?: string;
	year?: string | null;
	originalLanguage?: string;
};

export const TAGLINES = [
	'Pick a mood. We will do the scrolling.',
	'One good pick. A few ways out.',
	'For when the group chat says “anything”.',
	'Less browsing. More sitting down.',
	'Your evening has waited long enough.'
] as const;

export const HERO_COPY = {
	headline: 'Find your film',
	headlineAccent: 'by feeling.',
	tagline: 'Swipe the reel, pick a mood, and we’ll make the call.',
	catalogue: 'Hollywood, Bollywood, South Indian cinema: Hindi, Tamil, Telugu, Malayalam, Kannada.',
	start: 'Start',
	surprise: 'Surprise me'
} as const;

export const FOOTER_COPY = {
	credit: 'Built by Wasif.',
	github: 'GitHub',
	githubUrl: 'https://github.com/wasiif',
	githubLabel: 'GitHub profile, opens in a new tab',
	linksLabel: 'Project links',
	about: 'About Movpik',
	tmdbUrl: 'https://www.themoviedb.org',
	tmdb: 'TMDB',
	justWatchAttribution: 'Streaming availability data provided by',
	justWatch: 'JustWatch.',
	justWatchUrl: 'https://www.justwatch.com',
	ratings: 'Ratings from TMDB.',
	joke: 'No ads. No accounts. No opinions about your taste.',
	copied: 'Copied. Paste it wherever.',
	shared: 'Shared. Social interaction, technically.',
	actionError: 'That did not work. Check your browser permissions and try again.'
} as const;

export const ZONE_LABELS = {
	cozy: { label: 'cozy', subtitle: 'Blanket. Snacks. No notes.' },
	heavy: { label: 'heavy', subtitle: 'A little weight. Nothing syrupy.' },
	hyped: { label: 'hyped', subtitle: 'Louder, quicker, preferably fun.' },
	tense: { label: 'tense', subtitle: 'Keep the lights on. Maybe.' }
} as const satisfies Record<Zone, { label: string; subtitle: string }>;

const MOOD_PICKER_CHOICES = {
	cozy: { label: 'Cozy', subtitle: ZONE_LABELS.cozy.subtitle },
	heavy: { label: 'Heavy', subtitle: ZONE_LABELS.heavy.subtitle },
	hyped: { label: 'Hyped', subtitle: ZONE_LABELS.hyped.subtitle },
	tense: { label: 'Tense', subtitle: ZONE_LABELS.tense.subtitle },
	funny: { label: 'Funny', subtitle: 'A laugh would help. No homework.' },
	romantic: { label: 'Romantic', subtitle: 'A little tenderness. Keep it moving.' },
	weird: { label: 'Weird', subtitle: 'Take the less obvious turn.' }
} as const satisfies Record<PaletteMood, { label: string; subtitle: string }>;

export const LANGUAGE_OPTIONS = {
	hi: 'हिन्दी',
	ta: 'தமிழ்',
	te: 'తెలుగు',
	ml: 'മലയാളം',
	kn: 'ಕನ್ನಡ',
	bn: 'বাংলা',
	mr: 'मराठी',
	en: 'English'
} as const;

export const MOOD_BACKGROUNDS: Record<PaletteMood, string> = {
	cozy: '#FFB547',
	heavy: '#1E3A5F',
	hyped: '#FF4D2E',
	tense: '#0E0E10',
	funny: '#C8F031',
	romantic: '#FF8FB1',
	weird: '#00B3A4'
};

const INDIAN_LANGUAGE_CODES = new Set(Object.keys(LANGUAGE_OPTIONS).filter((code) => code !== 'en'));

export function languageName(code: string | undefined): string {
	if (!code) return copy.reveal.languageUnknown;
	return LANGUAGE_OPTIONS[code as keyof typeof LANGUAGE_OPTIONS] ?? code.toUpperCase();
}

export const LOADING_LINES = [
	'Ignoring anything with a “gritty reboot” subtitle.',
	'Checking if you have already seen this. (You have not. Probably.)',
	'Negotiating with 4,000 options. They are being difficult.',
	'Looking for a runtime that will not eat the whole evening.',
	'Asking the catalogue to get to the point.',
	'Removing films everyone pretends to have finished.',
	'Checking the mood. It has notes.',
	'Sorting out the crime from the crimes against pacing.',
	'Finding something your friends will not veto on principle.',
	'Checking which services are actually in your region.',
	'Giving the obvious picks a minute to leave.',
	'Consulting the part of the catalogue with good lighting.',
	'Filtering out anything described as “a wild ride”.',
	'One last check. The list is taking this personally.',
	'Almost there. The algorithm is putting on its coat.'
] as const;

export const REASON_TEMPLATES = {
	cozy: [
		'{runtime}. {genre}, for a {zone} mood. It came out in {year}; the sofa remains current.',
		'{runtime} of {genre}. A {zone} pick with no homework attached. From {year}.',
		'{genre}, {runtime}, and a {zone} mood. The plot can wait until you sit down.',
		'For a {zone} mood: {genre} from {year}, running {runtime}. Snacks are not a plot requirement.',
		'{runtime} of {genre}. Fits the {zone} brief without asking you to make a spreadsheet.',
		'{year} brought this {genre} along. {runtime}, and a properly {zone} sort of evening.',
		'{genre} for {runtime}. A {zone} pick; nobody needs to defend choosing it.'
	],
	heavy: [
		'{runtime} of {genre}, from {year}. A {zone} mood gets a story with some actual weight.',
		'{genre}, {runtime}, and a {zone} mood. It does not confuse loud with meaningful.',
		'A {year} {genre} for a {zone} evening. Set aside {runtime}; the plot can carry itself.',
		'{runtime} of {genre}. A {zone} pick with something to sit with afterward.',
		'For the {zone} mood: {genre} from {year}, taking {runtime} to make its point.',
		'{genre} and {runtime}. A {zone} choice; no inspirational speech included.',
		'{year}. {genre}. {runtime}. It suits a {zone} mood without making a production of it.'
	],
	hyped: [
		'{runtime} of {genre}, from {year}. A {zone} mood gets moving before the snacks are gone.',
		'{genre} for {runtime}. A {zone} pick with a sensible amount of momentum.',
		'In {year}, they made this {genre}. It runs {runtime}; your {zone} mood has somewhere to go.',
		'{runtime}, {genre}, and a {zone} mood. No twenty-minute preamble.',
		'A {year} {genre} for a {zone} evening. Set aside {runtime} and keep the remote nearby.',
		'{genre} that gets to the point in {runtime}. A {zone} pick; sitting still is optional.',
		'{runtime} of {genre}. The {zone} mood called for something with a pulse.'
	],
	tense: [
		'{runtime} of {genre}, from {year}. Appropriate for a {zone} mood. Probably.',
		'{genre} for {runtime}. A {zone} pick; the hallway can remain unexamined.',
		'This {year} {genre} runs {runtime}. It fits the {zone} mood and makes no promises about sleep.',
		'{runtime}, {genre}, a {zone} mood. You can leave one lamp on. We will not tell.',
		'A {year} {genre} for the {zone} corner of the evening. Allow {runtime} for nerves.',
		'{genre} that uses {runtime} wisely. A {zone} pick; no claims about your pulse.',
		'{runtime} of {genre}. The {zone} mood wanted tension, not another email.'
	]
} as const satisfies Record<Zone, readonly string[]>;

export const LONG_FILM_REASON_TEMPLATES = [
	'{runtime}. The interval is your business. The {genre} is ours.',
	'{runtime} of {genre}. Nobody is asking you to stay awake for the credits.',
	'{runtime}, a {genre}, and a sensible plan for snacks.',
	'{year} made room for a long {genre}. You have apparently done the same.'
] as const;

export const INDIAN_CINEMA_REASON_TEMPLATES = [
	'{runtime} of {genre} in {language}. The evening has made a solid commitment.',
	'{language}, {genre}, {runtime}. Subtitles are optional; attention is not.',
	'A {year} {genre} in {language}. Long enough to settle in, not to check email.',
	'{runtime} in {language}. The {genre} gets the screen; the phone can wait.'
] as const;

export const SEEN_IT_RESPONSES = [
	'Noted. Pretending that never happened.',
	'Fair. Great taste, bad timing.',
	'Right, you have already done this one.',
	'Crossed off. The list is learning.',
	'Seen it. Moving along without making a thing of it.',
	'Good catch. That one is old news to you.',
	'It has been. We will find another.',
	'Logged for this visit. Your memory remains better.'
] as const;

export const NOT_TONIGHT_RESPONSES = [
	'Fair. Not every evening needs a plot twist.',
	'Skipped. No hard feelings. It is a machine.',
	'Not tonight, then. We can read the room.',
	'Understood. That one can wait outside.',
	'Moving on. The evening is still young-ish.',
	'No case for the defence. Next.',
	'The mood has spoken. The title will recover.',
	'All right. Something else, with less negotiation.'
] as const;

export const EMPTY_STATE = {
	title: 'You have seen everything we had. Impressive. Or concerning. Go outside.',
	hint: 'Or change the mood, loosen the platform filter, and come back in.'
} as const;

export const ERROR_LINES: Record<ErrorKind, readonly string[]> = {
	network: [
		'The connection dropped. Check your internet, then try again.',
		'The catalogue is not answering. Check your connection and give it another go.'
	],
	api: [
		'The catalogue returned an error. Try again in a moment.',
		'That request did not make it through. Try again; the API may have opinions.'
	],
	rateLimit: [
		'Too many requests, apparently. Wait a minute, then try again.'
	],
	badInput: [
		'Those settings do not add up. Check them and try again.'
	]
};

export const WIDENED_NOTICE = 'Your standards were oddly specific, so we loosened them a little.';

export const NOT_FOUND = {
	title: 'Movpik: nothing at this address.',
	hint: 'Check the link, or head back to the mood picker.',
	home: 'Back to the beginning',
	errorTitle: 'Movpik: that did not go to plan.',
	errorHint: 'Try again, or head back to the mood picker.'
} as const;

export const PAGE_TITLES: Record<PaletteMood, string> = {
	cozy: 'Movpik: something cozy',
	heavy: 'Movpik: something heavy',
	hyped: 'Movpik: something hyped',
	tense: 'Movpik: something tense',
	funny: 'Movpik: something funny',
	romantic: 'Movpik: something romantic',
	weird: 'Movpik: something weird'
};
export const KONAMI_SEQUENCE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'] as const;

export const TMDB_ATTRIBUTION = 'This product uses the TMDB API but is not endorsed or certified by';
export const FOOTER_JOKE = 'Opinions about the picks are yours. The API bill is ours.';

export const EASTER_EGGS = [
	'Long. Pee first.',
	'This one has end credits. They are not a rumour.',
	'Remember where you parked. It may be a while.'
] as const;

let lastReasonIndex: Partial<Record<Zone, number>> = {};
let lastSpecialReasonIndex: { long?: number; indian?: number } = {};

function choose<T>(items: readonly T[], rng: () => number): T {
	const sample = rng();
	const normalized = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999, sample)) : 0;
	return items[Math.floor(normalized * items.length)];
}

function replaceSlots(template: string, values: Record<string, string>): string {
	return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');
}

function reasonRuntime(movie: ReasonMovie): string {
	if (movie.runtime) return `${movie.runtime} minutes`;
	if (movie.episodeRuntime) return `${movie.episodeRuntime} minutes per episode`;
	if (movie.seasons) return movie.seasons === 1 ? '1 season' : `${movie.seasons} seasons`;
	return 'an unlisted runtime';
}

export function reasonFor(movie: ReasonMovie, zone: Zone, rng: () => number = Math.random): string {
	const runtimeMinutes = movie.runtime ?? movie.episodeRuntime ?? 0;
	const indian = movie.originalLanguage !== undefined && INDIAN_LANGUAGE_CODES.has(movie.originalLanguage);
	const specialType = indian ? 'indian' : runtimeMinutes >= 150 ? 'long' : null;
	if (specialType) {
		const templates = specialType === 'indian' ? INDIAN_CINEMA_REASON_TEMPLATES : LONG_FILM_REASON_TEMPLATES;
		const previous = lastSpecialReasonIndex[specialType];
		const choices = templates.map((_, index) => index).filter((index) => index !== previous);
		const index = choose(choices, rng);
		lastSpecialReasonIndex[specialType] = index;
		return replaceSlots(templates[index], {
			runtime: reasonRuntime(movie),
			genre: movie.genres?.[0] ?? movie.genre ?? 'a story',
			zone,
			year: movie.year ?? 'an unlisted year',
			language: languageName(movie.originalLanguage)
		});
	}
	const templates = REASON_TEMPLATES[zone];
	const choices = templates.map((_, index) => index).filter((index) => index !== lastReasonIndex[zone]);
	const index = choose(choices, rng);
	lastReasonIndex[zone] = index;
	return replaceSlots(templates[index], {
		runtime: reasonRuntime(movie),
		genre: movie.genres?.[0] ?? movie.genre ?? 'a story',
		zone,
		year: movie.year ?? 'an unlisted year'
	});
}

export function seenItResponse(rng: () => number = Math.random): string {
	return choose(SEEN_IT_RESPONSES, rng);
}

export function notTonightResponse(rng: () => number = Math.random): string {
	return choose(NOT_TONIGHT_RESPONSES, rng);
}

export function errorFor(kind: ErrorKind, rng: () => number = Math.random): string {
	return choose(ERROR_LINES[kind], rng);
}

export function easterEggFor(movie: ReasonMovie, rng: () => number = Math.random): string | null {
	if (rng() >= 1 / 25) return null;
	return movie.runtime !== undefined && movie.runtime !== null && movie.runtime > 170
		? EASTER_EGGS[0]
		: choose(EASTER_EGGS.slice(1), rng);
}

export const copy = {
	brandName: 'Movpik',
	metaDescription: 'One film or series for the mood you are in. A few backups, no endless scroll.',
	appHeader: {
		homeLabel: 'Movpik home',
		note: 'One pick, no endless scroll',
		lightLabel: 'Switch to light mode',
		darkLabel: 'Switch to dark mode'
	},
	carousel: {
		eyebrow: 'Mood reel',
		nowShowing: 'Now showing',
		previous: 'Previous mood',
		next: 'Next mood',
		select: 'Select {mood} mood',
		placeholder: 'Your pick lands here'
	},
	tmdbAttribution: TMDB_ATTRIBUTION,
	footerJoke: FOOTER_JOKE,
	taglines: TAGLINES,
	pageTitles: PAGE_TITLES,
	notFound: NOT_FOUND,
	tmdbErrors: {
		configuration: 'The TMDB connection needs its API key. Check your server environment.',
		network: 'The catalogue is not answering. Check your connection and try again.',
		http: 'The catalogue returned an error. Try again in a moment.',
		invalidResponse: 'The catalogue sent data we could not read. Try again shortly.'
	},
	apiErrors: {
		badInput: errorFor('badInput', () => 0),
		tmdbFailure: errorFor('api', () => 0)
	},
	contextStrip: {
		title: 'Set the scene',
		optionalShort: 'Optional',
		time: 'Time',
		timeOptions: { short: 'Short', medium: 'Normal', long: 'Long', series: 'series' },
		company: "Who's watching",
		companyOptions: { solo: 'Me', partner: 'Partner', friends: 'Friends', family: 'Family' },
		intent: 'For this watch',
		intentOptions: { match: 'Match my mood', lift: 'Cheer me up' },
		intentHints: { match: 'Keep it close to where you are.', lift: 'We will lean lighter. No lecture.' },
		type: 'Format',
		typeOptions: { movie: 'movie', tv: 'series', either: 'either' },
		skipFamous: 'Skip the famous ones',
		skipFamousHint: 'You have probably seen those.',
		where: 'Where do you watch?',
		closeWhere: 'Close streaming options',
		language: 'Language',
		timeHint: 'How long?',
		companyHint: "Who's watching?",
		cheerHint: 'Lean lighter than the mood you picked.',
		skipHint: 'You have probably seen those.',
		options: 'Options',
		closeOptions: 'Close options',
		selected: 'Selected',
		seen: 'Seen it',
		notTonight: 'Not tonight',
		info: 'More information',
		languages: LANGUAGE_OPTIONS,
		anyLanguage: 'Any',
		languageHint: 'None selected means any language.',
		region: 'Your region',
		autoRegion: 'Use my region',
		regions: { US: 'United States', CA: 'Canada', GB: 'United Kingdom', AU: 'Australia', IN: 'India', DE: 'Germany', FR: 'France', JP: 'Japan' },
		anyPlatform: 'Any platform',
		providers: {
			netflix: { name: 'Netflix', mark: 'N' }, prime: { name: 'Prime Video', mark: 'prime' },
			disney: { name: 'Disney+', mark: 'D+' }, hulu: { name: 'Hulu', mark: 'hulu' },
			max: { name: 'Max', mark: 'max' }, apple: { name: 'Apple TV+', mark: 'tv+' },
			paramount: { name: 'Paramount+', mark: 'P+' }, peacock: { name: 'Peacock', mark: 'PCK' },
			crunchyroll: { name: 'Crunchyroll', mark: 'CR' }, youtube: { name: 'YouTube', mark: 'YT' },
			tubi: { name: 'Tubi', mark: 'tubi' }, appleStore: { name: 'Apple TV Store', mark: 'ATV' }
		},
		selectedPlatforms: 'platforms selected',
		find: 'Pick for me',
		loading: 'Finding a pick...'
	},
	reveal: {
		rating: 'TMDB {rating}',
		yearUnknown: 'Year not listed',
		runtimeMinutes: '{minutes} min', episodeMinutes: '{minutes} min per episode',
		runtimeUnknown: 'Runtime not listed', seasons: '{count} seasons', oneSeason: '1 season',
		languageRuntime: '{language}, {runtime}',
		languageRuntimeWithSeasons: '{language}, {runtime}, {seasons}',
		movieRuntimeLong: '{minutes} minutes',
		endsAtMovie: 'Start now, done by {time}',
		endsAtEpisode: 'Episode 1 ends at {time}',
		languageUnknown: 'Language not listed',
		reason: '{runtime} of {genre}, for a {zone} mood.',
		providerLink: 'Watch on {provider}', notStreaming: 'Not streaming here right now.',
		rentBuy: 'Rent or buy', trailer: 'Trailer', closeTrailer: 'Close trailer',
		ratings: 'Ratings',
		posterAlt: 'Poster for {title}',
		another: 'Another one', seen: 'Seen it', notTonight: 'Not tonight',
		save: 'Save', saved: 'Saved for this visit', share: 'Share', copyTitle: 'Copy title and link',
		shareCopied: 'Copied. Go annoy someone.',
		closeToast: 'Dismiss message',
		memory: 'Seen-it memory lasts until you close this tab.',
		widened: WIDENED_NOTICE,
		emptyTitle: EMPTY_STATE.title, emptyHint: EMPTY_STATE.hint, tryAgain: 'Adjust the context',
		backdropAlt: 'Backdrop for {title}', trailerTitle: 'Trailer for {title}'
	},
	flow: {
		failed: errorFor('api', () => 0),
		back: 'Back',
		retry: 'Try again'
	},
	moodPicker: {
		groupLabel: 'Choose a mood',
		choices: MOOD_PICKER_CHOICES,
		continue: 'Continue',
		continueHint: 'That should narrow it down. Probably.',
		...HERO_COPY
	},
	footer: FOOTER_COPY,
	loading: LOADING_LINES
} as const;
