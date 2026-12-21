<script lang="ts">
	import type { Component } from 'svelte';
	import {
		Alien, ArrowLeft, ArrowRight, ArrowSquareOut, ArrowsClockwise, Bookmark, CalendarBlank,
		CaretDown, CaretUp, Check, Clock, CloudRain, Code, Coffee, CopySimple,
		DiceFive, Eye, EyeSlash, GithubLogo, Heart, Info, Lightning, Play,
		Popcorn, ShareNetwork, Sliders, SmileyWink, Moon, SpinnerGap, Star, Sun, Television,
		Timer, Translate, Users, Warning, WifiSlash, X
	} from 'phosphor-svelte';

	const icons = {
		Alien, ArrowLeft, ArrowRight, ArrowSquareOut, ArrowsClockwise, Bookmark, CalendarBlank,
		CaretDown, CaretUp, Check, Clock, CloudRain, Code, Coffee, CopySimple,
		Dice: DiceFive, Eye, EyeSlash, GithubLogo, Heart, Info, Lightning, Moon, Play,
		Popcorn, ShareNetwork, Sliders, SmileyWink, SpinnerGap, Star, Sun, Television,
		Timer, Translate, Users, Warning, WifiSlash, Close: X
	} satisfies Record<string, Component>;

	type IconName = keyof typeof icons;
	let { name, size = 24, weight = 'regular' }: {
		name: IconName;
		size?: number | string;
		weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
	} = $props();

	const SelectedIcon = $derived(icons[name]);
</script>

<SelectedIcon size={size} weight={weight} color="currentColor" aria-hidden="true" focusable="false" />
