<script lang="ts">
	import type { List } from '$lib/types';
	import { lists } from '$lib/store';
	import { parseNames } from '$lib/lists';
	import { t } from '$lib/i18n';
	import InlineEdit from './InlineEdit.svelte';

	export let list: List;

	let newItemName = '';
	let editingItemId: string | null = null;

	function addItem() {
		if (!newItemName.trim()) return;
		lists.addItems(list.id, [newItemName]);
		newItemName = '';
	}

	/** Pasting multi-line text (e.g. a list copied from a doc) adds one item per line. */
	function handlePaste(e: ClipboardEvent) {
		const names = parseNames(e.clipboardData?.getData('text') ?? '');
		if (names.length < 2) return;
		e.preventDefault();
		lists.addItems(list.id, names);
	}
</script>

<section class="card bg-base-100 shadow-xl">
	<div class="card-body">
		<h2 class="card-title text-xl">📋 {$t('editor.items_title')}</h2>

		<form class="flex gap-2 mb-4" on:submit|preventDefault={addItem}>
			<input
				type="text"
				placeholder={$t('editor.item_placeholder')}
				class="input input-bordered flex-1 min-w-0"
				bind:value={newItemName}
				on:paste={handlePaste}
			/>
			<button type="submit" class="btn btn-primary" disabled={!newItemName.trim()}>
				{$t('editor.add_item')}
			</button>
		</form>

		{#if list.items.length < 2}
			<div class="alert alert-info">
				<span>{$t('editor.min_items')}</span>
			</div>
		{/if}

		{#if list.items.length > 0}
			<div class="overflow-x-auto">
				<table class="table table-zebra table-sm sm:table-md">
					<thead>
						<tr>
							<th>{$t('editor.table_item')}</th>
							<th class="text-center hidden sm:table-cell">{$t('editor.table_wins')}</th>
							<th class="text-center hidden sm:table-cell">{$t('editor.table_losses')}</th>
							<th class="text-right">{$t('editor.table_actions')}</th>
						</tr>
					</thead>
					<tbody>
						{#each list.items as item (item.id)}
							<tr>
								<td class="w-full">
									{#if editingItemId === item.id}
										<InlineEdit
											value={item.name}
											on:save={(e) => {
												lists.renameItem(list.id, item.id, e.detail);
												editingItemId = null;
											}}
											on:cancel={() => (editingItemId = null)}
										/>
									{:else}
										<span class="font-medium break-words">{item.name}</span>
										<span class="text-xs opacity-60 whitespace-nowrap sm:hidden">
											· {item.wins}W / {item.losses}L
										</span>
									{/if}
								</td>
								<td class="text-center hidden sm:table-cell">
									<span class="badge badge-success">{item.wins}</span>
								</td>
								<td class="text-center hidden sm:table-cell">
									<span class="badge badge-error">{item.losses}</span>
								</td>
								<td class="text-right whitespace-nowrap">
									{#if editingItemId !== item.id}
										<button
											class="btn btn-ghost btn-sm"
											title={$t('common.edit')}
											on:click={() => (editingItemId = item.id)}>✏️</button
										>
										<button
											class="btn btn-ghost btn-sm"
											title={$t('common.delete')}
											on:click={() => lists.deleteItem(list.id, item.id)}>🗑️</button
										>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</section>
