import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	TMDB_API_KEY: {
		schema: (value) => value
	},
	TMDB_API_READ_ACCESS_KEY: {
		schema: (value) => value
	}
});
