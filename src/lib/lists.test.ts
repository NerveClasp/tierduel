import { describe, expect, it } from 'vitest';
import * as ops from './lists';

const listWith = (...names: string[]) => ops.addItems(ops.createList('Test'), names);
const ids = (list: ReturnType<typeof listWith>) => list.items.map((i) => i.id);

describe('list operations', () => {
	it('creates a list with a fallback name', () => {
		expect(ops.createList('  ').name).toBe('Untitled List');
		expect(ops.createList(' Games ').name).toBe('Games');
	});

	it('adds trimmed, non-empty items', () => {
		const list = listWith(' a ', '', 'b');
		expect(list.items.map((i) => i.name)).toEqual(['a', 'b']);
	});

	it('parses pasted lines', () => {
		expect(ops.parseNames('a\r\n\n  b \nc')).toEqual(['a', 'b', 'c']);
	});

	it('records, overwrites and clears results with consistent stats', () => {
		let list = listWith('a', 'b');
		const [a, b] = ids(list);

		list = ops.recordResult(list, a, b);
		expect(list.items.map((i) => [i.wins, i.losses])).toEqual([[1, 0], [0, 1]]);

		// Re-voting the same pair replaces the result instead of double counting.
		list = ops.recordResult(list, b, a);
		expect(list.items.map((i) => [i.wins, i.losses])).toEqual([[0, 1], [1, 0]]);

		list = ops.clearResult(list, a, b);
		expect(list.items.every((i) => i.wins === 0 && i.losses === 0)).toBe(true);
		expect(list.items.every((i) => Object.keys(i.comparisons).length === 0)).toBe(true);
	});

	it('removes results against a deleted item', () => {
		let list = listWith('a', 'b', 'c');
		const [a, b, c] = ids(list);
		list = ops.recordResult(list, a, b);
		list = ops.recordResult(list, a, c);
		list = ops.deleteItem(list, b);
		expect(list.items.find((i) => i.id === a)).toMatchObject({
			wins: 1,
			losses: 0,
			comparisons: { [c]: 'win' }
		});
		expect(list.items.find((i) => i.id === c)?.comparisons).toEqual({ [a]: 'loss' });
	});

	it('does not rename to an empty string', () => {
		const list = listWith('a');
		expect(ops.renameItem(list, list.items[0].id, '   ').items[0].name).toBe('a');
		expect(ops.renameList(list, '  ').name).toBe('Test');
	});
});

describe('sanitizeLists', () => {
	it('drops garbage and dangling comparisons, recomputes stats', () => {
		const result = ops.sanitizeLists([
			null,
			{ id: 1 },
			{
				id: 'l1',
				name: 'L',
				lastUpdated: 5,
				items: [
					{ id: 'a', name: 'A', wins: 99, losses: 0, comparisons: { b: 'win', gone: 'win', c: 'meh' } },
					{ id: 'b', name: 'B', wins: 0, losses: 0, comparisons: { a: 'loss' } },
					{ name: 'no id' }
				]
			}
		]);
		expect(result).toHaveLength(1);
		expect(result[0].items).toHaveLength(2);
		expect(result[0].items[0]).toEqual({ id: 'a', name: 'A', wins: 1, losses: 0, comparisons: { b: 'win' } });
	});

	it('returns [] for non-arrays', () => {
		expect(ops.sanitizeLists({})).toEqual([]);
	});
});
