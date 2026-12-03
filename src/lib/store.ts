import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import type { List } from './types';
import * as ops from './lists';

const STORAGE_KEY = 'tierduel-lists';

function readStorage(): List[] {
	if (!browser) return [];
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? ops.sanitizeLists(JSON.parse(raw)) : [];
	} catch (e) {
		console.error('Failed to load lists from localStorage', e);
		return [];
	}
}

function writeStorage(lists: List[]) {
	try {
		const json = JSON.stringify(lists);
		if (localStorage.getItem(STORAGE_KEY) !== json) localStorage.setItem(STORAGE_KEY, json);
	} catch (e) {
		console.error('Failed to save lists to localStorage', e);
	}
}

/** All tier lists, autosaved to localStorage and kept in sync across open tabs. */
function createListsStore() {
	const store = writable<List[]>(readStorage());

	if (browser) {
		store.subscribe(writeStorage);
		window.addEventListener('storage', (e) => {
			if (e.key === STORAGE_KEY) store.set(readStorage());
		});
	}

	const update = (id: string, fn: (list: List) => List) =>
		store.update((lists) => lists.map((list) => (list.id === id ? fn(list) : list)));

	return {
		subscribe: store.subscribe,
		create(name: string): string {
			const list = ops.createList(name);
			store.update((lists) => [list, ...lists]);
			return list.id;
		},
		rename: (id: string, name: string) => update(id, (l) => ops.renameList(l, name)),
		remove: (id: string) => store.update((lists) => lists.filter((l) => l.id !== id)),
		addItems: (id: string, names: string[]) => update(id, (l) => ops.addItems(l, names)),
		renameItem: (id: string, itemId: string, name: string) =>
			update(id, (l) => ops.renameItem(l, itemId, name)),
		deleteItem: (id: string, itemId: string) => update(id, (l) => ops.deleteItem(l, itemId)),
		recordResult: (id: string, winnerId: string, loserId: string) =>
			update(id, (l) => ops.recordResult(l, winnerId, loserId)),
		clearResult: (id: string, aId: string, bId: string) =>
			update(id, (l) => ops.clearResult(l, aId, bId)),
		resetResults: (id: string) => update(id, ops.resetResults)
	};
}

export const lists = createListsStore();
