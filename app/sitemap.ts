import { client } from '@/lib/microcms-ts';
import { SITE_URL } from '@/lib/siteUrl';

import type { MetadataRoute } from 'next';

// デプロイ後に公開した記事も載るよう、1時間ごとに再生成する
export const revalidate = 3600;

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const [blogs, categories] = await Promise.all([
    client.getAllContents({
      endpoint: 'blogs',
      queries: { fields: ['id', 'updatedAt', 'revisedAt'] },
    }),
    client.getAllContents({
      endpoint: 'categories',
      queries: { fields: ['id', 'updatedAt'] },
    }),
  ]);

  const latest =
    blogs
      .map((blog) => blog.revisedAt ?? blog.updatedAt)
      .sort()
      .at(-1) ?? new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: latest, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/articles`, lastModified: latest, changeFrequency: 'daily', priority: 0.8 },
  ];

  const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${SITE_URL}/${blog.id}`,
    lastModified: blog.revisedAt ?? blog.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${SITE_URL}/categories/${category.id}`,
    lastModified: category.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  return [...staticPages, ...blogPages, ...categoryPages];
};

export default sitemap;
