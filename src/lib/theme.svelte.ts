export type ThemeMode = 'dark' | 'light';

class ThemeState {
	mode = $state<ThemeMode>('dark');

	toggle() {
		this.mode = this.mode === 'dark' ? 'light' : 'dark';
	}
}

export const theme = new ThemeState();
