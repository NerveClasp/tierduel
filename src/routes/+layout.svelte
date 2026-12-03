<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { t, locale, setLocale, initLocale, LOCALES } from '$lib/i18n';

	onMount(initLocale);
</script>

<div class="min-h-screen bg-base-200">
	<header class="navbar bg-base-100 shadow-md gap-2">
		<div class="navbar-start gap-2">
			<a href="{base}/" class="btn btn-ghost text-2xl font-bold text-primary px-2">
				⚔️ {$t('app.title')}
			</a>
		</div>
		<div class="navbar-center hidden lg:flex">
			<p class="text-sm text-base-content/60">{$t('app.subtitle')}</p>
		</div>
		<div class="navbar-end">
			<div class="join">
				{#each LOCALES as code}
					<button
						class="btn btn-xs join-item uppercase"
						class:btn-active={$locale === code}
						aria-pressed={$locale === code}
						on:click={() => setLocale(code)}>{code}</button
					>
				{/each}
			</div>
		</div>
	</header>

	<main class="container mx-auto px-4 py-8 max-w-6xl">
		<slot />
	</main>
</div>
