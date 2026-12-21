import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ request }) => {
	const country = request.headers.get('x-vercel-ip-country');
	return {
		initialRegion: country && /^[a-z]{2}$/i.test(country) ? country.toUpperCase() : ''
	};
};
