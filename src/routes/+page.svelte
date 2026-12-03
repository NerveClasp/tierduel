<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { lists } from '$lib/store';
	import { t } from '$lib/i18n';
	import Dashboard from '$lib/components/Dashboard.svelte';
	import ListEditor from '$lib/components/ListEditor.svelte';

	// The page is prerendered, so query params are only readable in the browser.
	// Lists are opened with plain `?list=<id>` links, so browser back/forward just works.
	$: listId = browser ? $page.url.searchParams.get('list') : null;
	$: activeList = listId ? ($lists.find((l) => l.id === listId) ?? null) : null;
</script>

<svelte:head>
	<title>
		{activeList ? `${activeList.name} · ${$t('app.title')}` : `${$t('app.title')} - ${$t('app.subtitle')}`}
	</title>
</svelte:head>

{#if activeList}
	<ListEditor list={activeList} />
{:else}
	<Dashboard />
{/if}
