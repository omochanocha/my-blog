---
title: "TypeScriptで公称型と代数的データ型を実現する"
publishedAt: 2026-07-26T13:01:42.620Z
updatedAt: 2026-07-27T18:50:42.896Z
categories: [typescript]
---

TypeScriptで公称型を実現するBranded Typeと代数的データ型を実現するDiscriminated Union（判別可能なユニオン型）という方法があるのでそれぞれ紹介する

## Branded Type

たとえば同じ`number`型でもビジネスドメイン的に区別したいときがある

記事情報を取得するgetPost関数に渡すpostIdと、ユーザー情報を取得するgetUser関数に渡すuserIdは同じ`number`型なので構造的部分型を採用しているTypeScriptではこれらを判別できない

だからうっかりgetPostにuserIdを渡してしまったりする、そこでBranded Typeを使えば同じ`number`型を区別することができる

```typescript
function getUser(userId: UserId) {
  return {
    id: userId,
    name: "taro",
    age: 20,
  };
}
function getPost(postId: PostId) {
  return {
    id: postId,
    title: "reactとtypescript解説",
    body: "reactとtypescriptは...",
  };
}

const userIdBrand = Symbol();
const postIdBrand = Symbol();

type UserId = string & { [userIdBrand]: unknown };
type PostId = string & { [postIdBrand]: unknown };

const userId = "abcd" as UserId;
const postId = "wxyz" as PostId;

const userData = getUser(userId); // ここでpostIdを渡すとコンパイルエラーになる
const postData = getPost(postId); // ここでuserIdを渡すとコンパイルエラーになる
```

## Discriminated Union（判別可能なユニオン型）

Discriminated Unionは違う構造のユニオン型を用意し、共通のプロパティによって型の絞り込みを行う

状態管理・イベント・APIレスポンスの型定義に有効

以下ではshape型に違う構造の型のユニオンを入れ、共通プロパティとして`kind`を定義している

```typescript
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2; // radiusが使える
    case "rect":
      return shape.width * shape.height;  // width/heightが使える
  }
}
```

### 参考

[https://qiita.com/uhyo/items/de4cb2085fdbdf484b83](https://qiita.com/uhyo/items/de4cb2085fdbdf484b83)
