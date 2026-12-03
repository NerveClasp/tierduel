<script lang="ts">
	import { goto } from '$app/navigation';
	import { lists } from '$lib/store';
	import { t, tc, locale } from '$lib/i18n';
	import InlineEdit from './InlineEdit.svelte';

	let newListName = '';
	let editingListId: string | null = null;

	$: sortedLists = [...$lists].sort((a, b) => b.lastUpdated - a.lastUpdated);

	function createList() {
		if (!newListName.trim()) return;
		const id = lists.create(newListName);
		newListName = '';
		goto(`?list=${id}`);
	}

	function deleteList(id: string, name: string) {
		if (confirm($t('list.delete_confirm', { name }))) lists.remove(id);
	}
</script>

<section class="space-y-6">
	<div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
		<h1 class="text-3xl font-bold">{$t('dashboard.title')}</h1>
		<form class="flex gap-2 w-full md:w-auto" on:submit|preventDefault={createList}>
			<input
				type="text"
				placeholder={$t('dashboard.placeholder')}
				class="input input-bordered flex-1 md:flex-none"
				bind:value={newListName}
			/>
			<button type="submit" class="btn btn-primary" disabled={!newListName.trim()}>
				{$t('dashboard.create')}
			</button>
		</form>
	</div>

	{#if sortedLists.length === 0}
		<div class="card bg-base-100 shadow-xl p-12 text-center">
			<p class="text-xl opacity-60">{$t('dashboard.empty')}</p>
			<p class="opacity-50">{$t('dashboard.empty_hint')}</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			{#each sortedLists as list (list.id)}
				<div class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow group">
					<div class="card-body">
						{#if editingListId === list.id}
							<InlineEdit
								value={list.name}
								on:save={(e) => {
									lists.rename(list.id, e.detail);
									editingListId = null;
								}}
								on:cancel={() => (editingListId = null)}
							/>
						{:else}
							<h2 class="card-title justify-between gap-2">
								<a
									href="?list={list.id}"
									class="hover:text-primary transition-colors break-words min-w-0"
								>
									{list.name}
								</a>
								<!-- Always visible on touch screens, revealed on hover/focus with a pointer -->
								<div
									class="flex shrink-0 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity"
								>
									<button
										class="btn btn-ghost btn-xs"
										title={$t('editor.rename')}
										on:click={() => (editingListId = list.id)}>✏️</button
									>
									<button
										class="btn btn-ghost btn-xs"
										title={$t('common.delete')}
										on:click={() => deleteList(list.id, list.name)}>🗑️</button
									>
								</div>
							</h2>
						{/if}
						<p class="text-xs opacity-50">
							{$tc('items', list.items.length)} •
							{$t('dashboard.updated', {
								date: new Date(list.lastUpdated).toLocaleDateString($locale)
							})}
						</p>
						<div class="card-actions justify-end mt-4">
							<a href="?list={list.id}" class="btn btn-primary btn-sm">{$t('dashboard.open')}</a>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>
