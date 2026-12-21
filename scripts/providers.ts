type Provider = { provider_id: number; provider_name: string };
type ProviderResponse = { movie: Provider[]; tv: Provider[] };

const endpoint = 'http://localhost:5173/api/dev/providers';
const response = await fetch(endpoint);
if (!response.ok) {
	throw new Error(`Provider lookup failed with HTTP ${response.status}.`);
}

const payload: unknown = await response.json();
if (!isProviderResponse(payload)) {
	throw new Error('The dev server returned an invalid provider response.');
}

for (const type of ['movie', 'tv'] as const) {
	console.log(`\n${type} providers in India`);
	for (const { provider_id, provider_name } of payload[type]
		.sort((a, b) => a.provider_name.localeCompare(b.provider_name))) {
		console.log(`${provider_id}\t${provider_name}`);
	}
}

function isProviderResponse(value: unknown): value is ProviderResponse {
	return typeof value === 'object' && value !== null
		&& 'movie' in value && isProviderList(value.movie)
		&& 'tv' in value && isProviderList(value.tv);
}

function isProviderList(value: unknown): value is Provider[] {
	return Array.isArray(value) && value.every((provider) =>
		typeof provider === 'object' && provider !== null
		&& 'provider_id' in provider && Number.isSafeInteger(provider.provider_id)
		&& 'provider_name' in provider && typeof provider.provider_name === 'string'
	);
}
