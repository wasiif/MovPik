import { buildDiscoverPlan, type Mood, type PickContext } from '../src/lib/mood.ts';

const examples: { name: string; mood: Mood; context: Omit<PickContext, 'languages'> }[] = [
	{ name: 'romantic and weird', mood: { primary: 'romantic', secondary: 'weird' }, context: { time: 'medium', company: 'solo', intent: 'match', type: 'either' } },
	{ name: 'cozy', mood: { primary: 'cozy' }, context: { time: 'short', company: 'partner', intent: 'match', type: 'movie' } },
	{ name: 'heavy', mood: { primary: 'heavy' }, context: { time: 'long', company: 'solo', intent: 'match', type: 'tv' } },
	{ name: 'hyped', mood: { primary: 'hyped' }, context: { time: 'short', company: 'friends', intent: 'match', type: 'movie' } },
	{ name: 'tense', mood: { primary: 'tense' }, context: { time: 'medium', company: 'solo', intent: 'match', type: 'tv' } },
	{ name: 'heavy, with a lift', mood: { primary: 'heavy' }, context: { time: 'short', company: 'family', intent: 'lift', type: 'either' } },
	{ name: 'tense, with a lift', mood: { primary: 'tense', secondary: 'weird' }, context: { time: 'medium', company: 'partner', intent: 'lift', type: 'tv' } },
	{ name: 'cozy series', mood: { primary: 'cozy' }, context: { time: 'series', company: 'family', intent: 'match', type: 'tv' } },
	{ name: 'funny and hyped', mood: { primary: 'hyped', secondary: 'funny' }, context: { time: 'long', company: 'friends', intent: 'match', type: 'either' } },
	{ name: 'romantic with a lift', mood: { primary: 'romantic' }, context: { time: 'medium', company: 'partner', intent: 'lift', type: 'movie' } }
];

for (const example of examples) {
	console.log(`\n${example.name}`);
	console.log(JSON.stringify(buildDiscoverPlan(example.mood, { ...example.context, languages: [] }), null, 2));
}
