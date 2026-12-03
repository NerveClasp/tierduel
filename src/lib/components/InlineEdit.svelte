<script lang="ts">
	import { createEventDispatcher, onMount } from 'svelte';
	import { t } from '$lib/i18n';

	export let value: string;
	export let small = true;

	const dispatch = createEventDispatcher<{ save: string; cancel: void }>();

	let draft = value;
	let input: HTMLInputElement;

	onMount(() => {
		input.focus();
		input.select();
	});

	function save() {
		const trimmed = draft.trim();
		if (trimmed && trimmed !== value) dispatch('save', trimmed);
		else dispatch('cancel');
	}
</script>

<form class="flex gap-2 flex-1 min-w-0" on:submit|preventDefault={save}>
	<input
		type="text"
		class="input input-bordered flex-1 min-w-0"
		class:input-sm={small}
		bind:this={input}
		bind:value={draft}
		on:keydown={(e) => e.key === 'Escape' && dispatch('cancel')}
	/>
	<button type="submit" class="btn btn-success" class:btn-sm={small} title={$t('common.save')}
		>✓</button
	>
	<button
		type="button"
		class="btn btn-ghost"
		class:btn-sm={small}
		title={$t('common.cancel')}
		on:click={() => dispatch('cancel')}>✗</button
	>
</form>
