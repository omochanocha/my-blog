import { cache } from 'react';

import { createClient } from 'microcms-ts-sdk';

import type { Blog, Category } from '../types/blog';
// import type { MicroCMSQueries } from 'microcms-js-sdk';
import type { MicroCMSGetListQueries } from 'microcms-ts-sdk';

if (process.env['MICROCMS_SERVICE_DOMAIN'] == null) {
  throw new Error('MICROCMS_SERVICE_DOMAIN is required');
}

if (process.env['MICROCMS_API_KEY'] == null) {
  throw new Error('MICROCMS_API_KEY is required');
}

interface Endpoints {
  list: {
    blogs: Blog;
    categories: Category;
  };
}

export const client = createClient<Endpoints>({
  serviceDomain: process.env['MICROCMS_SERVICE_DOMAIN'],
  apiKey: process.env['MICROCMS_API_KEY'],
});

// microCMS は limit 省略時に10件しか返さない。全件が必要なときは client.getAllContents を使う
// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const getList = async (queries?: MicroCMSGetListQueries<Endpoints>) => {
  const listData = await client.getList({ endpoint: 'blogs', ...(queries && { queries }) });
  return listData;
};

// generateMetadata とページ本体から同じ記事を取得するため、1回のリクエスト内で結果を使い回す
export const getDetail = cache(
  async (contentId: string, queries?: MicroCMSGetListQueries<Endpoints>) => {
    const detailDate = await client.getListDetail({
      endpoint: 'blogs',
      contentId,
      ...(queries && { queries }),
    });
    return detailDate;
  },
);
