<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import type { List } from '$lib/types';
	import { lists } from '$lib/store';
	import { t } from '$lib/i18n';
	import InlineEdit from './InlineEdit.svelte';
	import ItemTable from './ItemTable.svelte';
	import Duel from './Duel.svelte';
	import TierList from './TierList.svelte';

	export let list: List;

	let renaming = false;

	function deleteList() {
		if (!confirm($t('list.delete_confirm', { name: list.name }))) return;
		lists.remove(list.id);
		goto(`${base}/`, { replaceState: true });
	}
</script>

<div class="flex flex-col gap-8">
	<div class="flex flex-col gap-2">
		<a href="{base}/" class="link link-hover text-sm text-base-content/60 w-fit">
			← {$t('app.back')}
		</a>
		<div class="flex flex-wrap items-center gap-2 min-h-12">
			{#if renaming}
				<div class="flex flex-1 max-w-xl">
					<InlineEdit
						value={list.name}
						small={false}
						on:save={(e) => {
							lists.rename(list.id, e.detail);
							renaming = false;
						}}
						on:cancel={() => (renaming = false)}
					/>
				</div>
			{:else}
				<h1 class="text-3xl font-bold break-words min-w-0">{list.name}</h1>
				<button class="btn btn-ghost btn-sm" on:click={() => (renaming = true)}>
					✏️ {$t('editor.rename')}
				</button>
				<button class="btn btn-ghost btn-sm text-error" on:click={deleteList}>
					🗑️ {$t('editor.delete')}
				</button>
			{/if}
		</div>
	</div>

	<ItemTable {list} />

	{#if list.items.length >= 2}
		<Duel {list} />
	{/if}

	{#if list.items.length > 0}
		<TierList items={list.items} />
	{/if}
</div>
