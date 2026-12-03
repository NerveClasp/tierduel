<script lang="ts">
	import { TIERS, type Item, type Tier } from '$lib/types';
	import { groupByTier, rankItems } from '$lib/ranking';
	import { t } from '$lib/i18n';

	export let items: Item[];

	$: groups = groupByTier(rankItems(items));

	const tierLabelColors: Record<Tier, string> = {
		S: 'bg-red-500 text-white',
		A: 'bg-orange-400 text-black/80',
		B: 'bg-yellow-300 text-black/80',
		C: 'bg-green-400 text-black/80',
		D: 'bg-blue-400 text-black/80'
	};

	const tierBadgeColors: Record<Tier, string> = {
		S: 'badge-error',
		A: 'badge-warning',
		B: 'badge-accent',
		C: 'badge-success',
		D: 'badge-info'
	};
</script>

<section class="card bg-base-100 shadow-xl">
	<div class="card-body">
		<h2 class="card-title text-xl">🏆 {$t('tierlist.title')}</h2>
		<p class="text-base-content/60 text-sm mb-4">{$t('tierlist.hint')}</p>

		<div class="space-y-2">
			{#each TIERS as tier}
				{#if groups[tier].length > 0}
					<div class="flex items-stretch gap-2">
						<div
							class="flex-shrink-0 w-12 flex items-center justify-center rounded-lg font-bold text-xl {tierLabelColors[
								tier
							]}"
						>
							{tier}
						</div>
						<div class="flex flex-wrap gap-2 flex-1 p-2 bg-base-200 rounded-lg min-h-12 items-center">
							{#each groups[tier] as item (item.id)}
								<div
									class="badge {tierBadgeColors[tier]} badge-lg gap-1 py-3 h-auto"
									title="#{item.rank}"
								>
									<span class="font-medium">{item.name}</span>
									<span class="opacity-70 text-xs">({item.wins}W)</span>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			{/each}
		</div>
	</div>
</section>
