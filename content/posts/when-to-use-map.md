---
title: "自分が遭遇したMapの使いどころ"
publishedAt: 2026-05-19T11:34:11.360Z
updatedAt: 2026-09-16T15:42:28.646Z
categories: [typescript]
---

これまでJSでMapを使うことは業務でも個人開発でもなかったが、最近その機会に遭遇したのでまとめる

## 背景

userのidを渡したらそのuserの名前やプロフィール画像を返す関数を作りたいときがあった

つまりuserのidをキーに、user情報をvalueとして持つオブジェクトがあれば、idからuser情報を取得できる

## 解決策

以下のようなコードを書いた、usersに各userの情報が入っている

```typescript
const userById = new Map(users.map((u) => [u.id, u] as const));
```

すると`userById.get("任意のid名")`で特定のidからuser情報が取得できる

## 解説

Mapを使うと`get("キー名")`でそのキーの値が取得できる、今回はuserIdを渡している

Mapオブジェクトを作るときに初期値を入れたい場合は第一引数にタプルを入れる

### `as const`が付いている理由

TypeScriptでは`users.map((u) => [u.id, u]);`のように書くと、（User型が定義済みと仮定して）`(string | User)[]`と推論されてしまいタプルではなく配列になってしまう

Mapの初期値にはタプルを入れなければならないので`[string, User]`のようなタプルにするために`as const`を付ける必要がある
