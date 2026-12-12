# microCMS からリポジトリ内 Markdown への移行計画

## Context

記事は今 microCMS で管理している。これをリポジトリ内の Markdown ファイルに移し、将来は iPhone のメモ帳から気軽に投稿できるようにしたい。読者はほぼ自分だけで、Google のインデックスもほとんど積み上がっていないため、記事とカテゴリの ID（URL）は英語の kebab-case に変えてよいと決めた。

この計画は第1段階として、既存記事（公開記事と下書き）を Markdown に移し、サイトを microCMS なしで動くようにするところまでを扱う。iPhone からの投稿（iOS ショートカットで GitHub API を呼び PR を作る）は第2段階として別の計画にする。

### 既存コンテンツの取り出し方

microCMS には管理画面の CSV エクスポートがあるが、Team プラン以上でしか使えない（[公式マニュアル](https://document.microcms.io/manual/csv-export)）。Hobby プランではボタンが出ない。どのプランでも使える API から取り出す。API キーは `.env.local` にすでにある。

下書きも取り出すため、ユーザーが API キーに「下書きコンテンツの全取得」の権限を付けた。この権限があると、一覧 API は一度も公開していない下書きも返す（[コンテンツのステータス](https://document.microcms.io/manual/content-status)）。下書きには `publishedAt` が無い。注意点が2つある。

- 公開中の記事に未公開の下書きの変更があると、一覧 API はその記事の本文を下書きの値で返す（[公式ヘルプ](https://help.microcms.io/ja/knowledge/public-and-draft-content-filtering)の説明からの推測を含む）。API の応答だけではこの状態かどうかを見分けられない。実行前に管理画面でこの状態の記事が無いかを見る。あれば、公開するか下書きを捨てるかを先に決める。
- この権限を付けたキーが Vercel 本番と同じなら、本番サイトにはもう下書きが出ている可能性がある。トップはリクエストのたびに（fetch の結果は Data Cache に残っている可能性がある）、記事一覧と sitemap は1時間ごとに microCMS を読み、記事ページは `dynamicParams` の既定（true）で下書きの URL もその場で生成してキャッシュするためである。手順0で先に止める。

## 記事ファイルの形

```
content/
├── categories.json      # { "react": "React", "nextjs": "Next.js", ... } カテゴリ ID → 表示名
└── posts/
    └── typescript-branded-type.md   # ファイル名 = URL の slug
```

```markdown
---
title: TypeScript の Branded Type を紹介する
publishedAt: 2025-01-02T10:00:00.000Z
updatedAt: 2025-02-03T10:00:00.000Z   # 任意。無ければ publishedAt を使う
categories: [typescript]
---

本文（GFM）
```

下書きは次の形にする。`publishedAt` は書かなくてよい。公開するときに `draft: true` を消して `publishedAt` を書く。

```markdown
---
title: 書きかけの記事
draft: true
updatedAt: 2026-11-01T10:00:00.000Z
categories: []
---
```

- 下書きは本番（`VERCEL_ENV === 'production'`）では一覧にもページにも sitemap にも出さない。手元と Vercel の Preview では表示するので、PR のプレビューで公開前の見た目を確かめられる。Vercel は Preview デプロイに `X-Robots-Tag: noindex` を付けるので、検索には載らない。
- リポジトリは public なので、下書きも GitHub 上では誰でも読める。ユーザーはこれを受け入れた。
- slug は一度公開したら変えない。
- 新しい記事は `publishedAt: 2026-12-12` のように日付だけでも書けるようにする。時刻まで書くときは `2026-12-12T10:00:00+09:00` のようにタイムゾーンも書く（書かないと UTC として読まれ、日本時間で9時間ずれる）。

## 実装

### 0. 本番に下書きが出ないようにする（ユーザーが最初に行う）

- Vercel 本番の `MICROCMS_API_KEY` が、下書きの権限を付けたキーと同じかを確かめる。
- 同じなら、本番のキーの権限をすぐ元に戻し、本番を再デプロイする（その場で生成された下書きページのキャッシュを消すため）。fetch の結果が Vercel の Data Cache に残っている可能性があるので、Vercel の管理画面で Data Cache も Purge する。本番のトップ、`/articles`、`/sitemap.xml` に下書きが出ていないことを目で確かめる。
- 書き出し用には下書きの権限を付けた別のキーを発行し、`.env.export` に置く。このファイルは今はユーザーのグローバルな gitignore でしか除外されていないので、リポジトリの `.gitignore` にも足す。`.env.local` のキーは元の権限に戻す。
- 比較の基準値は、権限を付ける前のビルド（今の `.next/server/app/*.html`、19:18 のビルド）から取る。`next dev` も `.next/` を書き換えるので、実装に入る前の最初の作業として scratchpad へ写す。

### 1. 既存記事を Markdown に書き出す

- `scripts/export-microcms.mjs` を作る。Node 21 では TypeScript を直接実行できないので、素の JS で書く。
  - `fetch` で `https://<domain>.microcms.io/api/v1/blogs?limit=100` と `categories?limit=100` を取る（公開記事10件と下書き、カテゴリ11件）。API キーは環境変数から読む。
  - turndown（一時的な devDependency）を `codeBlockStyle: 'fenced'` で使い、HTML を Markdown にする。既存の記事に表や画像は無いので turndown-plugin-gfm は入れない。コードブロックの言語が既定のルールで ` ```x ` に出ないときだけ、ルールを足す。`<br>` は行末の空白2つではなく `\` で書き出す（`br: '\\'`。行末の空白はエディタに消されやすいため）。h2 の id は捨てる（後で marked-gfm-heading-id が振り直す）。
  - 公開記事の ID → slug、カテゴリ ID → slug の対応表をスクリプトに書く。公開記事の ID とタイトルは今のビルド結果（`.next/server/app/<id>.html`）から分かる。slug の案はタイトルから作り、ユーザーに確認してから確定する。対応表に無い公開記事があれば、何も書き出さずに止まる。
  - 下書きの ID とタイトルは実行するまで分からないので、下書きは仮の slug `draft-<ID>` で書き出す。ID は小文字にし、`_` を `-` にし、`-` が続けば1つにまとめ、前後の `-` は外す（kebab-case の検証を通すため）。公開するときに、ファイル名を正式な slug に変える。
  - 書き出す前に、公開記事と下書きを合わせて slug が重なっていないかを確かめる。重なっていれば何も書き出さずに止まる（後のファイルが前のファイルを上書きしないように）。
  - 書き出す frontmatter は `title`、`publishedAt`、`updatedAt`、`categories`。`publishedAt` の無い記事は下書きとして `draft: true` を付け、`publishedAt` は書かない。`content/categories.json` も書き出す。
  - 書き出した記事の一覧（slug、タイトル、公開か下書きか）を標準出力に出す。
  - 下書きは必須項目が空のことがあるので、`content` が無ければ空文字、`categories` が無ければ `[]` にする。`title` が無ければ一覧で警告し、タイトルはユーザーが決める。
- 実行はユーザーが行う（キーを含むファイルを読むため）: `node --env-file=.env.export scripts/export-microcms.mjs`
- 出力された Markdown を目で見て、生の HTML が残っていないか、コードブロックの言語が付いているかを確かめる。
- コミット1: スクリプトと `content/`。この時点ではサイトはまだ microCMS から読む。

### 2. サイトを Markdown から読むように切り替える

- 依存の追加: gray-matter、marked、marked-gfm-heading-id。入れたら marked の `engines` を見て、Vercel のプロジェクト設定の Node のバージョンが満たしているか確かめる。
  - 表、取り消し線、URL の自動リンクは marked の既定で出力されるので、GFM 用のプラグインは入れない。
  - marked-gfm-heading-id は github-slugger で見出しに id を振る。日本語の見出しはそのまま id になり、同じ見出しが続くと `-1` が付く。番号は `parse` を呼ぶたびに数え直す（marked 18.4.1 と marked-gfm-heading-id 4.1.5 で確かめた）。
- `lib/posts.ts` を新しく作る。`lib/microcms-ts.ts` の代わりになる。
  - `getAllPosts()`: `content/posts/*.md` を読み、Markdown を HTML にして `Blog` の形で返す。`publishedAt` の新しい順に並べる。`VERCEL_ENV === 'production'` のときは `draft: true` の記事を除く。下書きの `publishedAt` には `updatedAt` を入れ、`Blog` の型は変えない。React の `cache` で、1回のリクエスト（レンダー）の中では結果を使い回す（今の `getDetail` と同じ）。ビルド中はページごとに読み直すが、10件なので問題にならない。
  - `getPost(slug)`、`getAllCategories()`、`getPostsByCategory(categoryId)` は `getAllPosts()` の結果から作る。
  - `content/categories.json` は fs ではなく `import` で読み、バンドルに含める（関数のファイル追跡を気にしなくて済む）。
  - 入力の検証は投稿の入口なので必ず入れる。次のどれかに当たればビルドを失敗させ、ファイル名をエラーに出す。
    - title が無い。下書きでないのに publishedAt が無い。下書きなのに publishedAt も updatedAt も無い。日付として読めない
    - draft が真偽値でない
    - categories が配列でない、または `categories.json` に無いカテゴリがある
    - ファイル名が kebab-case でない、または既存のルートと同じ名前（`articles`、`categories`）
  - gray-matter は YAML の日付を `Date` にするので、文字列でも `Date` でも ISO 文字列にそろえる。
  - HTML の生成は `new Marked(gfmHeadingId())` を1つ作り、記事ごとに `parse(本文, { async: false })` を呼ぶ。`async: false` を付けると戻り値の型が `string` になる。
  - Markdown 中の生 HTML はサニタイズせずにそのまま出す。記事を書くのも PR をマージするのもユーザーだけなので、他人の書いた HTML が本番に入ることはない。`<details>` のような Markdown で書けない要素も書ける。本文でタグ名や `Array<string>` のような型に触れるときはバッククォートで囲む（囲まないと本物の要素として扱われ、文字が消える）。`<div>` のようなブロック要素は、前後に空行を入れて単独の行に書く（段落の中に書くと `<p>` の中に入り、hydration の警告が出る）。
- 出力する HTML は今の microCMS と同じ形（`<pre><code class="language-x">`、id 付きの h2）なので、`ParseAndHighlight`、`Toc`、`LeadingText`（`lib/text.ts` の `toLeadingText`）はそのまま使う。ただし marked はコードの末尾に改行を足すので、`ParseAndHighlight.tsx` でコードを取り出すところで末尾の改行を1つ外す。marked は本文の `'` を `&#39;` にするので、`lib/text.ts` の実体参照を戻す処理に `&#39;` を足す（足さないと一覧の冒頭文と description に `&#39;` が出る）。
- `types/blog.ts`: microcms-js-sdk の型をやめ、`publishedAt: string; updatedAt: string;` にする。`eyecatch` は使っていないので消す。`ArticleDetail` と `ArticleList` の `post.publishedAt ?? post.createdAt` は `post.publishedAt` にする。
- ページは次のように差し替える。
  - `app/page.tsx`: `getAllPosts()` を `slice` でページ分けし、件数は配列の長さにする。コメントアウトされた `getListCategories` の行は消す。トップは `searchParams` を使うので静的に生成されず、Vercel の関数がリクエストのたびに `content/posts` を読む。関数に `content/` が入るかは、`app/page.tsx` を `getAllPosts()` に切り替えたあとの `next build` で `.next/server/app/page.js.nft.json` を見て確かめる。`content/posts/*.md` が載っていれば何も足さない。載っていなければ `next.config.mjs` に `experimental.outputFileTracingIncludes: { '/': ['./content/**'] }` を足し、もう一度ビルドして載ったことを確かめる。
  - `app/[postId]/page.tsx`: `generateStaticParams` は `getAllPosts()` から作る。`getPost` が見つからなければ、ページと `generateMetadata` の両方で `notFound()` を呼ぶ。`export const dynamicParams = false;` を足す。
  - `app/categories/[categoryId]/page.tsx`: 記事のあるカテゴリだけ `generateStaticParams` に出し、`dynamicParams = false` にする。カテゴリ名は `categories.json` から取る。
  - `app/articles/page.tsx`、`app/sitemap.ts`: 記事はデプロイでしか変わらないので `revalidate` を消す。sitemap の記事の `lastModified` は `updatedAt`、カテゴリは記事のあるものだけを載せ、`lastModified` はそのカテゴリで最も新しい記事の `updatedAt` にする。トップと `/articles` の `lastModified` は、公開記事の `updatedAt` の最大値にする（今の `revisedAt ?? updatedAt` の代わり）。
- コミット2: 切り替え。

### 3. microCMS の後片付け

- 消すもの: `lib/microcms-ts.ts`、依存の microcms-js-sdk と microcms-ts-sdk、`next.config.mjs` の `images.microcms-assets.io`、`scripts/export-microcms.mjs`、turndown と（`preinstall` の typesync が足していれば）`@types/turndown`。
- 旧 URL のリダイレクトは原則入れない。「twitch のフォローチャンネルを並べ替えるアプリ」の記事を外部からリンクしている場合だけ、`next.config.mjs` の `redirects` に1行足す（ユーザーに確認する）。
- コミット3: 後片付け。

### 4. ユーザーが行う作業（デプロイ後）

- Vercel の環境変数 `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` を消す。
- microCMS から Vercel の Deploy Hook を呼ぶ Webhook があれば消す。
- Search Console で sitemap を送信し直す。
- サイトに問題がないと確かめてから、microCMS のサービスを消す。

## 範囲外

- iPhone からの投稿（第2段階で別に計画する）
- 記事への画像（今の記事に画像は無い）
- 予約公開
- microCMS の「公開終了」の記事（別の権限が要る。無ければ取り出さない）
- 埋め込みコンテンツ（stash の「microCMSの埋め込みコンテンツ対応」）
- カテゴリページごとの title

## 検証

- 移行前の比較用データ: 手順0で写した各記事のビルド済み HTML（`.next/server/app/<id>.html`）からタイトル、日付、h2 の数、`<pre` の数、本文のテキストの文字数（`toLeadingText` と同じ方法でタグを外して数える）、コードブロックの言語の並び（今は typescript 12個、css・html・shell が1個ずつ）を scratchpad に保存する（今は記事10件、h2 が合計38個、`<pre` が合計15個）。切り替え後に同じ値を取り、記事ごとに一致するかをスクリプトで比べる。slug が変わるので、記事はタイトルで突き合わせる。文字数は Markdown への変換で多少ずれるので、大きく減った記事だけを目で見る。この比較は公開記事だけが対象で、下書きは書き出した Markdown を目で見て確かめ、`grep '<[A-Za-z]'` でコードの外に `<` で始まるタグのような文字列が無いかも確かめる。
- 下書きの出し分け: `VERCEL_ENV=production next build` では下書きのページが生成されず、一覧と sitemap にも出ないこと。`VERCEL_ENV` なしの `next build` では下書きのページが生成されること。トップは動的なので、`VERCEL_ENV=production next start` で `/` と `/?page=2` に下書きが出ないことも確かめる。
- 本番へは master への merge で上げ、Vercel の「Promote to Production」は使わない（Preview のビルドには下書きが入っているため）。
- 本番に反映したら、下書きの URL（`/draft-...`）が 404 になること、`/sitemap.xml` に下書きが無いことを確かめる。出し分けは Vercel がビルドに `VERCEL_ENV` を渡すことに頼っているので、手元の再現だけでは足りない。
- 入力検証: 壊れたファイル（title が無い、未知のカテゴリ、categories が配列でない、大文字のファイル名、`articles.md`）を1つずつ `content/posts/` に一時的に置き、`next build` が失敗してエラーにファイル名が出ることを確かめてから消す。
- `tsc --noEmit`、`npm run lint`、`npx eslint lib/posts.ts types/blog.ts`（`npm run lint` は `app/` だけが対象）、`next build` が通ること。記事ページの数が、`VERCEL_ENV=production` のビルドでは10件、`VERCEL_ENV` なしのビルドでは10件と下書きの件数になること。
- ビルド後の `.next/server/app/page.js.nft.json` に `content/posts/*.md` が入っていること。Vercel の Preview デプロイでトップと `?page=2` が表示されること。
- `npm run dev` で記事を1件開き、目次、コードのハイライト（末尾に空行が出ないか）、ダークモード、カテゴリのリンクを目で確かめる。
- microCMS の環境変数を外した状態で `next build` が通ること（コミット3の後）。`next build` は `.env.local` を自動で読むので、ユーザーに `.env.local` を一時的に別名にしてもらってからビルドし、終わったら名前を戻してもらう。
