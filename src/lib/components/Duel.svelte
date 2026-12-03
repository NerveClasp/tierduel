<script lang="ts">
	import type { Item, List } from '$lib/types';
	import { lists } from '$lib/store';
	import { pairKey, pendingPairs, totalPairs } from '$lib/ranking';
	import { t } from '$lib/i18n';

	export let list: List;

	/** Pairs skipped this session; they go to the back of the queue. */
	let skipped = new Set<string>();
	/** Votes cast this session as [winnerId, loserId], newest last, for undo. */
	let history: Array<[string, string]> = [];

	let trackedListId = list.id;
	$: if (list.id !== trackedListId) {
		trackedListId = list.id;
		skipped = new Set();
		history = [];
	}

	$: pending = pendingPairs(list.items);
	$: current = pending.find(([a, b]) => !skipped.has(pairKey(a.id, b.id))) ?? pending[0] ?? null;
	$: total = totalPairs(list.items.length);
	$: done = total - pending.length;

	function choose(winner: Item, loser: Item) {
		lists.recordResult(list.id, winner.id, loser.id);
		history = [...history, [winner.id, loser.id]];
	}

	function skip() {
		if (!current || pending.length < 2) return;
		const key = pairKey(current[0].id, current[1].id);
		const allSkipped = pending.every(([a, b]) => {
			const k = pairKey(a.id, b.id);
			return k === key || skipped.has(k);
		});
		// Once everything has been skipped, start a new round of skipping.
		skipped = allSkipped ? new Set([key]) : new Set(skipped).add(key);
	}

	function undo() {
		const last = history.at(-1);
		if (!last) return;
		history = history.slice(0, -1);
		lists.clearResult(list.id, last[0], last[1]);
		// Bring the undone pair straight back up.
		const key = pairKey(last[0], last[1]);
		if (skipped.has(key)) {
			skipped = new Set(skipped);
			skipped.delete(key);
		}
	}

	function reset() {
		if (!confirm($t('compare.reset_confirm'))) return;
		lists.resetResults(list.id);
		skipped = new Set();
		history = [];
	}

	function handleKeydown(e: KeyboardEvent) {
		const target = e.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable]')) return;

		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
			e.preventDefault();
			undo();
			return;
		}
		if (e.ctrlKey || e.metaKey || e.altKey || !current) return;

		const [a, b] = current;
		if (e.key === 'ArrowLeft') choose(a, b);
		else if (e.key === 'ArrowRight') choose(b, a);
		else if (e.key === 'ArrowDown') skip();
		else return;
		e.preventDefault();
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<section class="card bg-base-100 shadow-xl">
	<div class="card-body">
		<div class="flex flex-wrap justify-between items-center gap-2">
			<h2 class="card-title text-xl">⚔️ {$t('compare.title')}</h2>
			<div class="flex gap-1">
				<button class="btn btn-ghost btn-sm" on:click={undo} disabled={history.length === 0}>
					↶ {$t('compare.undo')}
				</button>
				{#if done > 0}
					<button class="btn btn-ghost btn-sm" on:click={reset}>🔄 {$t('compare.restart')}</button>
				{/if}
			</div>
		</div>

		<div class="flex items-center gap-3 mb-4">
			<progress class="progress progress-primary flex-1" value={done} max={total}></progress>
			<span class="text-base-content/60 text-sm whitespace-nowrap">
				{$t('compare.progress', { done, total })}
			</span>
		</div>

		{#if current}
			{@const [a, b] = current}
			<p class="text-center text-base-content/70 mb-2">{$t('compare.prompt')}</p>
			<div class="flex flex-col md:flex-row gap-4 items-center justify-center">
				<button
					class="btn btn-outline btn-primary w-full md:w-64 h-auto min-h-32 py-4 text-xl font-bold normal-case flex-col"
					on:click={() => choose(a, b)}
				>
					<span class="break-words max-w-full">{a.name}</span>
					<span class="text-xs font-normal opacity-70">{a.wins}W / {a.losses}L</span>
				</button>

				<div class="flex-shrink-0 text-3xl font-bold text-base-content/40">VS</div>

				<button
					class="btn btn-outline btn-secondary w-full md:w-64 h-auto min-h-32 py-4 text-xl font-bold normal-case flex-col"
					on:click={() => choose(b, a)}
				>
					<span class="break-words max-w-full">{b.name}</span>
					<span class="text-xs font-normal opacity-70">{b.wins}W / {b.losses}L</span>
				</button>
			</div>

			<div class="flex flex-col items-center gap-1 mt-4">
				<button class="btn btn-ghost btn-sm" on:click={skip} disabled={pending.length < 2}>
					{$t('compare.skip')} →
				</button>
				<p class="text-xs text-base-content/40 hidden md:block">{$t('compare.shortcuts')}</p>
			</div>
		{:else}
			<div class="alert alert-success">
				<span>🎉 {$t('compare.complete')}</span>
			</div>
		{/if}
	</div>
</section>
