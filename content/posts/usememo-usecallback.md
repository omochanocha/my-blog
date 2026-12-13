---
title: "useMemoとuseCallbackの使いどころ"
publishedAt: 2025-04-05T10:49:00.000Z
updatedAt: 2026-04-19T17:48:57.202Z
categories: [react]
---

## useMemo

コンポーネント内で新たに定数を定義し、そこに関数の返り値を代入する際にその関数の再計算を防ぐために使う

```typescript
const val = useMemo(someFunction(arg),[]);
```

もしくは配列を操作するときに使う

```typescript
const filteredEntryList = useMemo(
 () =>
   filterDate
   ? entryList.filter( (entry) => entry.date.toLocaleDateString() === filterDate.toLocaleDateString(), )
   : entryList,
 [entryList, filterDate],
);
```

## useCallback

`React.memo()`と併用してコンポーネントの不要な再レンダリングを防ぐ（※`React.memo()`はpropsを渡さなければ再レンダリングがスキップされる）

`useCallback`でラップした関数を`React.memo()`のコンポーネントにpropsとして渡すと再レンダリングを抑えることができる
