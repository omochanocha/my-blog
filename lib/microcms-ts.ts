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

// microCMS は limit 省略時に10件しか返さないため、既定値を上限の100にする
// shortcut: 101件目以降は取れない。記事が100件を超えたら offset で全件取得するループに変える
const LIST_LIMIT = 100;

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const getList = async (queries?: MicroCMSGetListQueries<Endpoints>) => {
  const listData = await client.getList({
    endpoint: 'blogs',
    queries: { limit: LIST_LIMIT, ...queries },
  });
  return listData;
};

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const getListCategories = async (queries?: MicroCMSGetListQueries<Endpoints>) => {
  const listData = await client.getList({
    endpoint: 'categories',
    queries: { limit: LIST_LIMIT, ...queries },
  });
  return listData;
};

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const getDetail = async (contentId: string, queries?: MicroCMSGetListQueries<Endpoints>) => {
  const detailDate = await client.getListDetail({
    endpoint: 'blogs',
    contentId,
    ...(queries && { queries }),
  });
  return detailDate;
};
