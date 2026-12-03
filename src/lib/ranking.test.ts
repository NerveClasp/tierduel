import { describe, expect, it } from 'vitest';
import { groupByTier, pendingPairs, rankItems, totalPairs } from './ranking';
import * as ops from './lists';

const listWith = (...names: string[]) => ops.addItems(ops.createList('Test'), names);

describe('rankItems', () => {
	it('returns [] for no items', () => {
		expect(rankItems([])).toEqual([]);
	});

	it('puts everything in the middle tier before any votes', () => {
		const ranked = rankItems(listWith('a', 'b', 'c').items);
		expect(ranked.every((i) => i.tier === 'B')).toBe(true);
	});

	it('ranks by win rate, not raw wins', () => {
		let list = listWith('a', 'b', 'c', 'd');
		const [a, b, c, d] = list.items.map((i) => i.id);
		// a: 1-0 (100%), b: 2-1 (67%)
		list = ops.recordResult(list, a, c);
		list = ops.recordResult(list, b, c);
		list = ops.recordResult(list, b, d);
		list = ops.recordResult(list, d, b);
		const names = rankItems(list.items).map((i) => i.name);
		expect(names[0]).toBe('a');
	});

	it('uses head-to-head as a tiebreaker', () => {
		let list = listWith('a', 'b');
		const [a, b] = list.items.map((i) => i.id);
		list = ops.recordResult(list, b, a);
		expect(rankItems(list.items).map((i) => i.name)).toEqual(['b', 'a']);
	});

	it('spreads a complete round robin across S..D', () => {
		let list = listWith('1', '2', '3', '4', '5', '6');
		// Item with lower index always wins.
		for (let i = 0; i < list.items.length; i++)
			for (let j = i + 1; j < list.items.length; j++)
				list = ops.recordResult(list, list.items[i].id, list.items[j].id);
		const groups = groupByTier(rankItems(list.items));
		expect(groups.S.map((i) => i.name)).toEqual(['1', '2']);
		expect(groups.D.map((i) => i.name)).toEqual(['6']);
	});
});

describe('pendingPairs', () => {
	it('lists every uncompared pair exactly once', () => {
		const list = listWith('a', 'b', 'c', 'd');
		expect(pendingPairs(list.items)).toHaveLength(totalPairs(4));
	});

	it('is stable across calls', () => {
		const list = listWith('a', 'b', 'c', 'd', 'e');
		const keys = (pairs: ReturnType<typeof pendingPairs>) => pairs.map(([x, y]) => x.id + y.id);
		expect(keys(pendingPairs(list.items))).toEqual(keys(pendingPairs([...list.items])));
	});

	it('excludes compared pairs and prefers items that played less', () => {
		let list = listWith('a', 'b', 'c', 'd');
		const [a, b] = list.items.map((i) => i.id);
		list = ops.recordResult(list, a, b);
		const pairs = pendingPairs(list.items);
		expect(pairs).toHaveLength(5);
		const [x, y] = pairs[0];
		expect(new Set([x.name, y.name])).toEqual(new Set(['c', 'd']));
	});
});
