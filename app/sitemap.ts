import { getAllCategories, getAllPosts, getPostsByCategory } from '@/lib/posts';
import { SITE_URL } from '@/lib/siteUrl';

import type { Blog } from '@/types/blog';
import type { MetadataRoute } from 'next';

const latestUpdatedAt = (posts: Blog[]): string | Date =>
  posts
    .map((post) => post.updatedAt)
    .sort()
    .at(-1) ?? new Date();

const sitemap = (): MetadataRoute.Sitemap => {
  const blogs = getAllPosts();
  const latest = latestUpdatedAt(blogs);

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: latest, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/articles`, lastModified: latest, changeFrequency: 'daily', priority: 0.8 },
  ];

  const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${SITE_URL}/${blog.id}`,
    lastModified: blog.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const categoryPages: MetadataRoute.Sitemap = getAllCategories().map((category) => ({
    url: `${SITE_URL}/categories/${category.id}`,
    lastModified: latestUpdatedAt(getPostsByCategory(category.id)),
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  return [...staticPages, ...blogPages, ...categoryPages];
};

export default sitemap;
