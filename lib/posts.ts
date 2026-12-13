import { cache } from 'react';

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import matter from 'gray-matter';
import { Marked } from 'marked';
import { gfmHeadingId } from 'marked-gfm-heading-id';

// fs ではなく import で読み、バンドルに含める
import categoryNames from '../content/categories.json';

import type { Blog, Category } from '../types/blog';

const POSTS_DIR = path.join(process.cwd(), 'content/posts');
const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// app/ の固定のルートと同じ slug は記事ページにできない
const RESERVED_SLUGS = ['articles', 'categories'];

const names: Record<string, string> = categoryNames;
const marked = new Marked(gfmHeadingId());

const invalid = (file: string, message: string): Error =>
  new Error(`content/posts/${file}: ${message}`);

// gray-matter は YAML の日付を Date にするので、文字列でも Date でも ISO 文字列にそろえる
const toIso = (file: string, key: string, value: unknown): string | undefined => {
  if (value == null) return undefined;
  const date = value instanceof Date || typeof value === 'string' ? new Date(value) : undefined;
  if (date == null || Number.isNaN(date.getTime())) {
    throw invalid(file, `${key} を日付として読めません`);
  }
  return date.toISOString();
};

const loadPost = (file: string): { post: Blog; draft: boolean } => {
  const slug = file.slice(0, -'.md'.length);
  if (!KEBAB_CASE.test(slug)) throw invalid(file, 'ファイル名は kebab-case にしてください');
  if (RESERVED_SLUGS.includes(slug)) throw invalid(file, `${slug} はファイル名に使えません`);

  const { data, content } = matter(readFileSync(path.join(POSTS_DIR, file), 'utf8'));

  const title: unknown = data['title'];
  if (typeof title !== 'string' || title === '') throw invalid(file, 'title がありません');

  const draft: unknown = data['draft'] ?? false;
  if (typeof draft !== 'boolean') throw invalid(file, 'draft は true か false にしてください');

  const publishedAt = toIso(file, 'publishedAt', data['publishedAt']);
  const updatedAt = toIso(file, 'updatedAt', data['updatedAt']);
  if (!draft && publishedAt == null) throw invalid(file, 'publishedAt がありません');
  // 下書きの公開日には updatedAt を表示する
  const shownPublishedAt = publishedAt ?? updatedAt;
  if (shownPublishedAt == null) throw invalid(file, '下書きには updatedAt が必要です');

  const categoryIds: unknown = data['categories'];
  if (!Array.isArray(categoryIds)) throw invalid(file, 'categories は配列にしてください');
  const categories: Category[] = categoryIds.map((id: unknown) => {
    const name = typeof id === 'string' ? names[id] : undefined;
    if (typeof id !== 'string' || name == null) {
      throw invalid(file, `categories.json に無いカテゴリです: ${String(id)}`);
    }
    return { id, name };
  });

  return {
    post: {
      id: slug,
      title,
      content: marked.parse(content, { async: false }),
      categories,
      publishedAt: shownPublishedAt,
      updatedAt: updatedAt ?? shownPublishedAt,
    },
    draft,
  };
};

/** 全記事を公開日の新しい順に返す。本番では下書きを除く */
export const getAllPosts = cache((): Blog[] => {
  const isProduction = process.env['VERCEL_ENV'] === 'production';
  return readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map(loadPost)
    .filter(({ draft }) => !(isProduction && draft))
    .map(({ post }) => post)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
});

export const getPost = (slug: string): Blog | undefined =>
  getAllPosts().find((post) => post.id === slug);

/** 記事が1件以上あるカテゴリだけを返す */
export const getAllCategories = (): Category[] => {
  const categories = new Map(
    getAllPosts().flatMap((post) => post.categories.map((c) => [c.id, c] as const)),
  );
  return [...categories.values()];
};

export const getPostsByCategory = (categoryId: string): Blog[] =>
  getAllPosts().filter((post) => post.categories.some((c) => c.id === categoryId));
