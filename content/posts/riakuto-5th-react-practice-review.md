---
title: "りあクト！第5版③React実践編を読んだ感想"
publishedAt: 2026-03-24T16:39:36.859Z
updatedAt: 2026-05-05T16:35:04.738Z
categories: [review, react, nextjs, typescript]
---

## はじめに

第4版と違ってSPAとReact RouterやNext.jsといったライブラリを使ったそれぞれの書き方が紹介されていた

自分はNext.jsをよく使うのでその視点から感想を書く

## 11章 ルーティングについて

基礎的な部分は知っていた

第4版と違ってReact RouterやNext.jsといったライブラリを使った方法が紹介されていた

## 12章 外部リソースのデータ取得について

データ取得方法について**Fetch-on-Render**, **Fetch-then-Render**, **Render-as-You-Fetch**の3つのアプローチ方法が紹介されていた

### Fetch-on-Render

レンダリングした上でフェッチするパターン

フェッチしたデータである`members`とローディングの状態をステートで持ち回り、`useEffect`でフェッチする

```typescript
const [members, setMembers] = useState<Member[]>([]);
const [isLoading, setIsLoading] = useState(false);

useEffect(() => {
  async function fetchMembers() {
    setIsLoading(true);

    try {
      const membersData = await getMembers();
      setMembers(membersData);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        throw new Error("GitHub API Error", { cause: error });
      }
    } finally {
      setIsLoading(false);
    }
  }

  void fetchMembers();
}, [orgId]);
```

### Fetch-then-Render

先にまとめてフェッチしてからレンダリングするパターン

Server Componentsでフェッチすればレンダリング時にはフェッチ済みのデータが用意されている

### Render-as-You-Fetch

Suspenseを使ってその中で取得したデータをレンダリングするパターン

Client Componentsでは`use()`や**SWR**・**TanStack Query(React Query)**を使う

Server Componentsでは以下のようにする

```typescript
// 使う側
<Suspense fallback={<Loading />}>
  <SuspendComponent />
</Suspense>

// SuspendComponent
export default async function SuspendComponent({ props }) {
  const arg = await FetchFunction();

  // 省略
}
```

-   `use()`について\
    コンポーネントの**propsで受け取ったPromise**をコンポーネント内で解決できるもの

```typescript
export default function SomeComponent({ promiseProps }) {
  const resolvedProps = use(promiseProps );
}
```

ただしNext.jsではそのページでSuspenseが使われていなくてもloadingファイルを自動的にページ全体にSuspenseを適用してそのloadingファイルをfallbackとして表示するようになっているので注意

## 13章 エラーハンドリングについて

Next.js組み込みのError Boundaryでは受け取ったエラーの内容でエラーページをカスタマイズできないとのこと

またServer Componentsで発生したエラーについては情報が削ぎ落とされている

## 14章 メモ化について

`useCallback()`はもともと知っていたので個人的に学びになったのは「コンポーネントのレンダリングに直接関係しない値は基本的にstateにすべきではない。そういう場合はuseRefを使う」という部分\
確かにむやみにstateにするとその値が変わったときに再レンダリングを引き起こしてしまう

## 15章 フォームでのデータ更新について

### 15-1 Reactアプリでフォームデータを扱う際に最低限考慮すること

-   フォームの入力データを何によって保持・管理するか（stateかそれ以外か）
-   データをどこにsubmitしてどのようにハンドリングするか

### フォームの送信中の状態

送信状態の管理のための`useTransition()`と`useFormStatus()`

`useTransition()`は他にもユーザー操作や計算結果などを画面に反映させる優先度を下げるためのもの(**Transition Updates**)

例えばインクリメンタルサーチやフィルタリング、タブの切り替えに使う

`useFormStatus()`はそのコンポーネントが属するフォームについての情報を取得してくれるHooks API

`<form>`ブロック内においたコンポーネントでしか有効にならないので注意

デモページは[こちら](https://riakuto5-0-playground.vercel.app/)

### フォーム操作のUIへの反映タイミングを管理する

`useDefferdValue()`の紹介

楽観的更新を実現するための`useOptimistic()`の紹介

### 15-2

フォームは基本Client Componentsで実装する

`useActionState()`の紹介

### 15-3

これまでのフォームライブラリのデファクトスタンダードの変遷

これからのフォームライブラリに求められる要件とそれを満たすライブラリであるConformの紹介、ライブラリの選定をする際に求められる要件を整理するのが大事だと思った

react-hook-formとの比較は以下記事に

[https://ask-nugey.com/posts/react-hook-form-vs-conform](https://ask-nugey.com/posts/react-hook-form-vs-conform)
