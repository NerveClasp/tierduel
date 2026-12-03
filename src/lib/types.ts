export type Result = 'win' | 'loss';

export interface Item {
	id: string;
	name: string;
	/** Derived from `comparisons`; stored for convenience. */
	wins: number;
	/** Derived from `comparisons`; stored for convenience. */
	losses: number;
	/** Result of this item against another item, keyed by the other item's id. */
	comparisons: Record<string, Result>;
}

export interface List {
	id: string;
	name: string;
	items: Item[];
	lastUpdated: number;
}

export const TIERS = ['S', 'A', 'B', 'C', 'D'] as const;
export type Tier = (typeof TIERS)[number];

export interface RankedItem extends Item {
	tier: Tier;
	rank: number;
}
