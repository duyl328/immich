<script lang="ts">
  import UserPageLayout from '$lib/components/layouts/user-page-layout.svelte';
  import RatingGroupSection from '$lib/components/culling/rating-group-section.svelte';
  import { Route } from '$lib/route';
  import { Icon } from '@immich/ui';
  import { mdiArrowLeft } from '@mdi/js';
  import { t } from 'svelte-i18n';
  import type { PageData } from './$types';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();

  const totalRated = $derived(
    Object.values(data.statistics.byRating).reduce((sum, n) => sum + n, 0),
  );
  const totalAssets = $derived(totalRated + data.statistics.unrated);

  const ratingGroups = $derived([
    { rating: 5, count: data.statistics.byRating[5] },
    { rating: 4, count: data.statistics.byRating[4] },
    { rating: 3, count: data.statistics.byRating[3] },
    { rating: 2, count: data.statistics.byRating[2] },
    { rating: 1, count: data.statistics.byRating[1] },
    { rating: null, count: data.statistics.unrated },
  ] as const);
</script>

<UserPageLayout title={data.meta.title}>
  <div class="w-full max-w-2xl mx-auto py-6 px-4">

    <!-- Back link + header -->
    <div class="mb-6 flex items-center gap-3">
      <a href={Route.culling()} class="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
        <Icon icon={mdiArrowLeft} size="18" />
        {$t('culling')}
      </a>
      <span class="text-gray-300 dark:text-gray-600">/</span>
      <span class="text-sm font-medium text-gray-900 dark:text-white">{$t('culling_by_rating')}</span>
    </div>

    <div class="mb-2 flex items-center justify-between">
      <p class="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
        {totalAssets.toLocaleString()} photos · click a group to cull
      </p>
      {#if data.statistics.unrated > 0}
        <span class="text-xs text-orange-500 font-medium">
          {data.statistics.unrated.toLocaleString()} need rating
        </span>
      {/if}
    </div>

    <!-- Rating groups -->
    <div class="space-y-3">
      {#each ratingGroups as group (group.rating ?? 'unrated')}
        <RatingGroupSection rating={group.rating} count={group.count} />
      {/each}
    </div>
  </div>
</UserPageLayout>
