import { TIERS, type Item, type RankedItem, type Tier } from './types';

/**
 * Win rate in [0, 1]. Unlike raw wins, this is fair while comparisons are still incomplete
 * (an item that played 2 and won 2 shouldn't rank below one that played 9 and won 3).
 * Items with no results sit in the middle. Once every pair is compared it orders exactly like wins.
 */
export function score(item: Item): number {
	const played = item.wins + item.losses;
	return played ? item.wins / played : 0.5;
}

function tierFor(normalized: number): Tier {
	if (normalized >= 0.8) return 'S';
	if (normalized >= 0.6) return 'A';
	if (normalized >= 0.4) return 'B';
	if (normalized >= 0.2) return 'C';
	return 'D';
}

export function rankItems(items: Item[]): RankedItem[] {
	if (items.length === 0) return [];

	const scores = new Map(items.map((item) => [item.id, score(item)]));
	const sorted = [...items].sort((a, b) => {
		const diff = scores.get(b.id)! - scores.get(a.id)!;
		if (diff !== 0) return diff;

		// Tiebreaker: head-to-head result
		const aVsB = a.comparisons[b.id];
		if (aVsB === 'win') return -1;
		if (aVsB === 'loss') return 1;

		return b.wins - a.wins || a.name.localeCompare(b.name);
	});

	const max = scores.get(sorted[0].id)!;
	const min = scores.get(sorted[sorted.length - 1].id)!;
	const range = max - min;

	return sorted.map((item, index) => ({
		...item,
		// When everything is tied there's no signal yet: put it all in the middle tier.
		tier: range === 0 ? 'B' : tierFor((scores.get(item.id)! - min) / range),
		rank: index + 1
	}));
}

export function groupByTier(ranked: RankedItem[]): Record<Tier, RankedItem[]> {
	const groups = Object.fromEntries(TIERS.map((tier) => [tier, []])) as unknown as Record<
		Tier,
		RankedItem[]
	>;
	for (const item of ranked) groups[item.tier].push(item);
	return groups;
}

export function pairKey(aId: string, bId: string): string {
	return aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
}

/** FNV-1a: a cheap, stable string hash, used to order pairs pseudo-randomly but deterministically. */
function hash(str: string): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

export function totalPairs(itemCount: number): number {
	return (itemCount * (itemCount - 1)) / 2;
}

/**
 * All pairs that haven't been compared yet, best next comparison first.
 *
 * Pairs whose items have played the fewest comparisons come first, so results spread evenly
 * and the tier list is meaningful early on. Ties are broken by a stable hash, so the order
 * looks shuffled but doesn't jump around between renders, and the hash also picks which
 * item appears on the left.
 */
export function pendingPairs(items: Item[]): Array<[Item, Item]> {
	const pairs: Array<{ pair: [Item, Item]; weight: number; h: number }> = [];
	for (let i = 0; i < items.length; i++) {
		for (let j = i + 1; j < items.length; j++) {
			const a = items[i];
			const b = items[j];
			if (a.comparisons[b.id]) continue;
			const h = hash(pairKey(a.id, b.id));
			pairs.push({
				pair: h & 1 ? [a, b] : [b, a],
				weight: a.wins + a.losses + b.wins + b.losses,
				h
			});
		}
	}
	return pairs.sort((x, y) => x.weight - y.weight || x.h - y.h).map((p) => p.pair);
}
