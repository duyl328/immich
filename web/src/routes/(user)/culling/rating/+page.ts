import { authenticate } from '$lib/utils/auth';
import { getFormatter } from '$lib/utils/i18n';
import { getCullingStatistics } from '@immich/sdk';
import type { PageLoad } from './$types';

export const load = (async ({ url }) => {
  await authenticate(url);
  const $t = await getFormatter();
  const statistics = await getCullingStatistics();

  return {
    statistics,
    meta: {
      title: $t('culling_by_rating'),
    },
  };
}) satisfies PageLoad;
