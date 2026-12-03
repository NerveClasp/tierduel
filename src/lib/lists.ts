// Pure operations on a single List. Every function returns a new List and never mutates its input.
import type { Item, List, Result } from './types';

const uid = () => crypto.randomUUID();

export function createList(name: string): List {
	return { id: uid(), name: name.trim() || 'Untitled List', items: [], lastUpdated: Date.now() };
}

/** Recompute wins/losses from the comparisons map so they can never drift out of sync. */
export function withStats(item: Item): Item {
	let wins = 0;
	let losses = 0;
	for (const result of Object.values(item.comparisons)) {
		if (result === 'win') wins++;
		else losses++;
	}
	return { ...item, wins, losses };
}

function touch(list: List, items: Item[]): List {
	return { ...list, items, lastUpdated: Date.now() };
}

export function renameList(list: List, name: string): List {
	const trimmed = name.trim();
	return trimmed ? { ...list, name: trimmed, lastUpdated: Date.now() } : list;
}

/** Split pasted text into item names: one per line, blanks dropped. */
export function parseNames(text: string): string[] {
	return text
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
}

export function addItems(list: List, names: string[]): List {
	const added: Item[] = names
		.map((name) => name.trim())
		.filter(Boolean)
		.map((name) => ({ id: uid(), name, wins: 0, losses: 0, comparisons: {} }));
	return added.length ? touch(list, [...list.items, ...added]) : list;
}

export function renameItem(list: List, id: string, name: string): List {
	const trimmed = name.trim();
	if (!trimmed) return list;
	return touch(
		list,
		list.items.map((item) => (item.id === id ? { ...item, name: trimmed } : item))
	);
}

export function deleteItem(list: List, id: string): List {
	return touch(
		list,
		list.items
			.filter((item) => item.id !== id)
			.map((item) => {
				if (!(id in item.comparisons)) return item;
				const { [id]: _removed, ...comparisons } = item.comparisons;
				return withStats({ ...item, comparisons });
			})
	);
}

function setResult(item: Item, otherId: string, result: Result | null): Item {
	const { [otherId]: _previous, ...rest } = item.comparisons;
	return withStats({ ...item, comparisons: result ? { ...rest, [otherId]: result } : rest });
}

export function recordResult(list: List, winnerId: string, loserId: string): List {
	return touch(
		list,
		list.items.map((item) => {
			if (item.id === winnerId) return setResult(item, loserId, 'win');
			if (item.id === loserId) return setResult(item, winnerId, 'loss');
			return item;
		})
	);
}

/** Forget the result between two items (used for undo). */
export function clearResult(list: List, aId: string, bId: string): List {
	return touch(
		list,
		list.items.map((item) => {
			if (item.id === aId) return setResult(item, bId, null);
			if (item.id === bId) return setResult(item, aId, null);
			return item;
		})
	);
}

export function resetResults(list: List): List {
	return touch(
		list,
		list.items.map((item) => ({ ...item, wins: 0, losses: 0, comparisons: {} }))
	);
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

/**
 * Validate data loaded from storage. Malformed lists/items are dropped, dangling comparisons
 * (pointing at items that no longer exist) are removed and stats are recomputed.
 */
export function sanitizeLists(data: unknown): List[] {
	if (!Array.isArray(data)) return [];
	return data.filter(isObject).flatMap((raw): List[] => {
		if (typeof raw.id !== 'string' || !Array.isArray(raw.items)) return [];
		const rawItems = raw.items.filter(
			(item): item is Record<string, unknown> =>
				isObject(item) && typeof item.id === 'string' && typeof item.name === 'string'
		);
		const ids = new Set(rawItems.map((item) => item.id as string));
		const items = rawItems.map((item) => {
			const comparisons: Record<string, Result> = {};
			if (isObject(item.comparisons)) {
				for (const [otherId, result] of Object.entries(item.comparisons)) {
					if (ids.has(otherId) && (result === 'win' || result === 'loss')) {
						comparisons[otherId] = result;
					}
				}
			}
			return withStats({
				id: item.id as string,
				name: item.name as string,
				wins: 0,
				losses: 0,
				comparisons
			});
		});
		return [
			{
				id: raw.id,
				name: typeof raw.name === 'string' && raw.name ? raw.name : 'Untitled List',
				items,
				lastUpdated: typeof raw.lastUpdated === 'number' ? raw.lastUpdated : Date.now()
			}
		];
	});
}
