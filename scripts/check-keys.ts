const endpoint = 'http://localhost:5173/api/dev/check-keys';

try {
	const response = await fetch(endpoint);
	if (!response.ok) {
		console.error(`Key check failed with HTTP ${response.status}.`);
		process.exitCode = 1;
	} else {
		const result: unknown = await response.json();
		if (!isCheckResult(result)) {
			console.error('The dev server returned an unreadable key-check result.');
			process.exitCode = 1;
		} else {
			printResult('TMDB', result.tmdb);
			if (!result.tmdb.ok) process.exitCode = 1;
		}
	}
} catch {
	console.error('Could not reach the dev server. Start it with npm run dev, then retry.');
	process.exitCode = 1;
}

function isCheckResult(value: unknown): value is { tmdb: CheckStatus } {
	return typeof value === 'object' && value !== null
		&& 'tmdb' in value && isCheckStatus(value.tmdb);
}

type CheckStatus = { ok: true } | { ok: false; status: number; message: string };

function isCheckStatus(value: unknown): value is CheckStatus {
	if (typeof value !== 'object' || value === null || !('ok' in value)) return false;
	if (value.ok === true) return true;
	return value.ok === false && 'status' in value && typeof value.status === 'number'
		&& 'message' in value && typeof value.message === 'string';
}

function printResult(name: string, result: CheckStatus) {
	if (result.ok) console.log(`${name}: OK`);
	else console.error(`${name}: ${result.message} (HTTP ${result.status})`);
}
