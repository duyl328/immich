<script lang="ts">
  import { Route } from '$lib/route';
  import { searchAssets, type AssetResponseDto } from '@immich/sdk';
  import { Icon } from '@immich/ui';
  import { mdiChevronRight, mdiStar, mdiStarOutline } from '@mdi/js';
  import { onMount } from 'svelte';

  type Props = {
    rating: number | null;
    count: number;
  };

  let { rating, count }: Props = $props();

  let previews: AssetResponseDto[] = $state([]);

  const stars = $derived(rating ?? 0);
  const label = $derived(rating === null ? 'Unrated' : `${rating} Star${rating > 1 ? 's' : ''}`);
  const cullingHref = $derived(
    Route.search(rating === null ? { rating: null } : { rating }),
  );

  onMount(async () => {
    if (count === 0) return;
    try {
      const result = await searchAssets({
        metadataSearchDto: { rating: rating ?? undefined, size: 8, page: 1 },
      });
      previews = result.assets.items;
    } catch {
      // preview load failure is non-fatal
    }
  });
</script>

<div class="rounded-2xl border border-gray-200 dark:border-immich-dark-gray overflow-hidden">
  <!-- Section header -->
  <div class="flex items-center justify-between px-5 py-4 bg-gray-50 dark:bg-immich-dark-gray/50">
    <div class="flex items-center gap-3">
      <!-- Stars -->
      <div class="flex gap-0.5">
        {#each { length: 5 } as _, i}
          <Icon
            icon={i < stars ? mdiStar : mdiStarOutline}
            size="18"
            class={i < stars ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}
          />
        {/each}
      </div>
      <span class="font-semibold text-gray-900 dark:text-white">{label}</span>
      {#if count > 0}
        <span class="rounded-full bg-gray-200 dark:bg-gray-700 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-300">
          {count.toLocaleString()}
        </span>
      {/if}
    </div>

    {#if count > 0}
      <a
        href={cullingHref}
        class="flex items-center gap-1 rounded-lg bg-immich-primary px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-immich-primary/90 dark:bg-immich-dark-primary dark:hover:bg-immich-dark-primary/90"
      >
        Cull {count.toLocaleString()} photos
        <Icon icon={mdiChevronRight} size="16" />
      </a>
    {:else}
      <span class="text-sm text-gray-400">No photos</span>
    {/if}
  </div>

  <!-- Preview thumbnails -->
  {#if previews.length > 0}
    <div class="flex gap-1 p-2 bg-white dark:bg-immich-dark-bg overflow-hidden">
      {#each previews as asset (asset.id)}
        <div class="relative aspect-square w-full max-w-[12.5%] shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
          <img
            src={`/api/assets/${asset.id}/thumbnail?size=preview`}
            alt=""
            class="size-full object-cover"
            loading="lazy"
          />
        </div>
      {/each}
      {#if count > previews.length}
        <a
          href={cullingHref}
          class="relative flex aspect-square w-full max-w-[12.5%] shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-semibold text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          +{(count - previews.length).toLocaleString()}
        </a>
      {/if}
    </div>
  {:else if count === 0}
    <div class="px-5 py-3 text-sm text-gray-400 dark:text-gray-500">No photos in this group.</div>
  {/if}
</div>
