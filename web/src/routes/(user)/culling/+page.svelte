<script lang="ts">
  import UserPageLayout from '$lib/components/layouts/user-page-layout.svelte';
  import CullingDimensionCard from '$lib/components/culling/culling-dimension-card.svelte';
  import { Route } from '$lib/route';
  import { t } from 'svelte-i18n';
  import {
    mdiAccountOutline,
    mdiContentCut,
    mdiFolderOutline,
    mdiStarOutline,
    mdiTagMultipleOutline,
  } from '@mdi/js';
  import type { PageData } from './$types';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();

  const totalRated = $derived(
    Object.values(data.statistics.byRating).reduce((sum, n) => sum + n, 0),
  );
  const totalAssets = $derived(totalRated + data.statistics.unrated);
  const ratedPercent = $derived(totalAssets > 0 ? Math.round((totalRated / totalAssets) * 100) : 0);
</script>

<UserPageLayout title={data.meta.title}>
  <div class="w-full max-w-2xl mx-auto py-6 px-4">

    <!-- Header stats -->
    <div class="mb-8 rounded-2xl bg-gray-50 p-5 dark:bg-immich-dark-gray">
      <div class="flex items-center gap-3 mb-4">
        <div class="flex size-10 items-center justify-center rounded-xl bg-immich-primary/10 text-immich-primary dark:bg-immich-dark-primary/20 dark:text-immich-dark-primary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-5 fill-current">
            <path d={mdiContentCut} />
          </svg>
        </div>
        <div>
          <h2 class="text-base font-semibold text-gray-900 dark:text-white">{$t('culling')}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            {totalAssets.toLocaleString()} photos total · {ratedPercent}% rated
          </p>
        </div>
      </div>

      <!-- Rating distribution bar -->
      {#if totalAssets > 0}
        <div class="flex h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          {#each [5, 4, 3, 2, 1] as star}
            {@const pct = (data.statistics.byRating[star as 1|2|3|4|5] / totalAssets) * 100}
            {#if pct > 0}
              <div
                class="h-full transition-all"
                style="width: {pct}%; background-color: hsl({(star - 1) * 30 + 30}, 70%, 50%)"
                title="{star}★: {data.statistics.byRating[star as 1|2|3|4|5]}"
              ></div>
            {/if}
          {/each}
        </div>
        <div class="mt-2 flex justify-between text-xs text-gray-400">
          <span>{data.statistics.unrated.toLocaleString()} unrated</span>
          <span>{totalRated.toLocaleString()} rated</span>
        </div>
      {/if}
    </div>

    <!-- Dimension cards -->
    <div class="space-y-3">
      <p class="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">
        {$t('culling')} — choose a dimension
      </p>

      <CullingDimensionCard
        href={Route.cullingByRating()}
        icon={mdiStarOutline}
        title={$t('culling_by_rating')}
        count={data.statistics.unrated}
        description="Group photos by star rating. Review low-rated first, then work up."
        badge={data.statistics.unrated > 0 ? `${data.statistics.unrated.toLocaleString()} unrated` : undefined}
      />

      <CullingDimensionCard
        href={Route.folders()}
        icon={mdiFolderOutline}
        title="By Folder"
        count={totalAssets}
        description="Browse and cull photos by their original folder structure."
      />

      <CullingDimensionCard
        href={Route.people()}
        icon={mdiAccountOutline}
        title="By Person"
        count={totalAssets}
        description="Focus on photos of specific people. Select the best shots of each person."
      />

      <CullingDimensionCard
        href={Route.tags()}
        icon={mdiTagMultipleOutline}
        title="By Tag"
        count={totalAssets}
        description="Review photos within a specific tag or category."
      />
    </div>
  </div>
</UserPageLayout>
