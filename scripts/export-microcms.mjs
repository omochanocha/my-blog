// microCMS の記事（公開と下書き）とカテゴリを content/ に Markdown で書き出す。移行で一度だけ使う。
// 実行: node --env-file=.env.export scripts/export-microcms.mjs
import { mkdir, writeFile } from 'node:fs/promises';

import TurndownService from 'turndown';

const domain = process.env['MICROCMS_SERVICE_DOMAIN'];
const apiKey = process.env['MICROCMS_API_KEY'];
if (!domain || !apiKey) throw new Error('MICROCMS_SERVICE_DOMAIN と MICROCMS_API_KEY が必要です');

// 公開記事の microCMS ID → slug
const POST_SLUGS = {
  '4wahax0bf': 'dev-environment-2026',
  '6pdyzeh6djll': 'twitch-follow-sorter-release',
  '8veb6tl1a': 'image-lazy-loading',
  dkqy69yh0: 'state-initial-value-from-props',
  ggy4088l8: 'grokking-algorithms-review',
  lp6km03u4: 'react-component-types',
  szg6_nsk33y: 'when-to-use-map',
  tz5nikmae: 'riakuto-5th-react-practice-review',
  'uggb-up83vsl': 'usememo-usecallback',
  xnytz70kaqki: 'typescript-nominal-and-algebraic-types',
};

// カテゴリの microCMS ID → slug
const CATEGORY_SLUGS = {
  '3ix567xtmly': 'react',
  '4xcnncvic': 'css',
  '9w_0363rxnrg': 'javascript',
  g5y2a3znopje: 'typescript',
  ifcs3ag_o3ok: 'html',
  'k-da4lx307': 'review',
  u4e1l28b0: 'nextjs',
  'xz2j1-slka': 'algorithm',
};

// 書き出さないもの: サイトに出ていないテスト記事とサンプル記事、記事の無いカテゴリ
const SKIP_POSTS = ['qmer0y83bfsv', 'cw58e45oqml', 'ylnc-0-_e', 'ld-d1u6r2b', 'ymd87z-m7l'];
const SKIP_CATEGORIES = ['ws1i1ij7jj9', 'xuedigyhl98', '6z6wek4gx9'];

const fetchList = async (endpoint) => {
  const res = await fetch(`https://${domain}.microcms.io/api/v1/${endpoint}?limit=100`, {
    headers: { 'X-MICROCMS-API-KEY': apiKey },
  });
  if (!res.ok) throw new Error(`${endpoint}: ${res.status} ${await res.text()}`);
  const { contents, totalCount } = await res.json();
  if (contents.length !== totalCount)
    throw new Error(`${endpoint}: ${totalCount} 件のうち ${contents.length} 件しか取れていません`);
  return contents;
};

const [allBlogs, allCategories] = await Promise.all([fetchList('blogs'), fetchList('categories')]);
for (const b of allBlogs.filter((b) => SKIP_POSTS.includes(b.id))) {
  console.log(`飛ばす  ${b.id}  ${b.title}`);
}
const blogs = allBlogs.filter((b) => !SKIP_POSTS.includes(b.id));
const categories = allCategories.filter((c) => !SKIP_CATEGORIES.includes(c.id));

// 対応表の漏れと slug の重なりは、何も書き出す前に調べる
const errors = [];
for (const c of categories) {
  if (!CATEGORY_SLUGS[c.id]) errors.push(`対応表に無いカテゴリ: ${c.id} ${c.name}`);
}
for (const b of blogs) {
  for (const c of b.categories ?? []) {
    if (SKIP_CATEGORIES.includes(c.id))
      errors.push(`${b.id} ${b.title} が除外したカテゴリ ${c.name} を使っています`);
  }
}
const draftSlug = (id) =>
  `draft-${id.toLowerCase().replace(/_/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')}`;
const posts = blogs.map((b) => {
  const draft = b.publishedAt == null;
  const slug = draft ? draftSlug(b.id) : POST_SLUGS[b.id];
  if (!slug) errors.push(`対応表に無い公開記事: ${b.id} ${b.title}`);
  return { ...b, draft, slug };
});
const seen = new Set();
for (const p of posts) {
  if (p.slug && seen.has(p.slug)) errors.push(`slug が重なっています: ${p.slug}`);
  seen.add(p.slug);
}
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  br: '\\',
});

// JSON の文字列は YAML の二重引用符の文字列としても読める
const yamlString = (s) => JSON.stringify(s);

await mkdir('content/posts', { recursive: true });
await writeFile(
  'content/categories.json',
  JSON.stringify(
    Object.fromEntries(categories.map((c) => [CATEGORY_SLUGS[c.id], c.name])),
    null,
    2,
  ) + '\n',
);

for (const p of posts) {
  const front = [
    `title: ${yamlString(p.title ?? '')}`,
    ...(p.draft ? ['draft: true'] : [`publishedAt: ${p.publishedAt}`]),
    `updatedAt: ${p.updatedAt}`,
    `categories: [${(p.categories ?? []).map((c) => CATEGORY_SLUGS[c.id]).join(', ')}]`,
  ];
  const body = turndown.turndown(p.content ?? '');
  await writeFile(`content/posts/${p.slug}.md`, `---\n${front.join('\n')}\n---\n\n${body}\n`);
  console.log(
    `${p.draft ? '下書き' : '公開  '}  ${p.slug}  ${p.title ?? '(タイトルなし: 決めてください)'}`,
  );
}
