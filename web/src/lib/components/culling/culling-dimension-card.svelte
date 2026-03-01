<script lang="ts">
  import { Icon } from '@immich/ui';

  type Props = {
    href: string;
    icon: string;
    title: string;
    count: number;
    description: string;
    badge?: string;
  };

  let { href, icon, title, count, description, badge }: Props = $props();
</script>

<a
  {href}
  class="group flex items-center gap-4 rounded-2xl border border-gray-200 p-5 transition-all hover:border-immich-primary hover:bg-immich-primary/5 dark:border-immich-dark-gray dark:hover:border-immich-dark-primary dark:hover:bg-immich-dark-primary/10"
>
  <div class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-immich-primary/10 text-immich-primary dark:bg-immich-dark-primary/20 dark:text-immich-dark-primary">
    <Icon {icon} size="24" />
  </div>

  <div class="min-w-0 flex-1">
    <div class="flex items-center gap-2">
      <span class="font-semibold text-gray-900 dark:text-white">{title}</span>
      {#if badge}
        <span class="rounded-full bg-immich-primary/15 px-2 py-0.5 text-xs font-medium text-immich-primary dark:bg-immich-dark-primary/20 dark:text-immich-dark-primary">
          {badge}
        </span>
      {/if}
    </div>
    <div class="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</div>
  </div>

  <div class="text-right shrink-0">
    <div class="text-xl font-bold text-gray-900 dark:text-white">{count.toLocaleString()}</div>
    <div class="text-xs text-gray-400">photos</div>
  </div>
</a>
