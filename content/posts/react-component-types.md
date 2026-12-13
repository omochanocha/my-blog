---
title: "Reactでのコンポーネントの型の付け方"
publishedAt: 2025-01-27T01:12:00.000Z
updatedAt: 2026-05-10T13:29:35.838Z
categories: [react, typescript]
---

CustomProps型があり、これをコンポーネントの型にする

```typescript
type CustomeProps = {
  todoText: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClick: () => void;
};
```

## アロー関数で定義したコンポーネントの場合

JSX.Elementを使った書き方は

```typescript
export const InputTodo = async ({ todoText, onChange, onClick}: CustomProps): React.JSX.Element => {
  return (
    // ...
  )
}
```

React.FCを使った書き方は

```typescript
export const InputTodo: React.FC<CustomProps> = async ({ todoText, onChange, onClick }) => {
  return (
    // ...
  )
}
```

## 関数宣言で定義したコンポーネントの場合

```typescript
export async function InputTodo({ todoText, onChange, onClick }: CustomProps) {
  return (
    // ...
  )
}
```
