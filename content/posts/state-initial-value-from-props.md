---
title: "stateの初期値にpropsを渡したらpropsが変わってもstateが変化しなかった話"
publishedAt: 2026-05-31T22:00:51.539Z
updatedAt: 2026-12-12T14:42:56.397Z
categories: [react]
---

## 経緯

クライアントコンポーネントで親から渡ってきたpropsを使ってstateを初期化しようとした

```typescript
function SomeComponent({ props }) {
  const [hoge, setHoge] = useState(props);
}
```

ここでpropsが変わったときにstateも変更する（再度初期化する）と思っていた

## なぜ変わらないか

クライアントでの操作によってpropsが動的に変わってもstateは変更しない

なぜならuseStateの初期値はコンポーネントの**マウント時**に評価され（初期化され）、以降は更新関数でしかstateを更新できないから

propsが変わったときにページのリロードを発生させるなどの、アンマウント→マウントの流れを意図的に作れば初期化はされるが、そのためだけにページリロードが入るのはユーザーは不快に思うだろう...

## 再マウントと再レンダリングの違い

調べていたら先人の有用な解説があった

[Hooks時代のReactライフサイクル完全理解への道](https://zenn.dev/yodaka/articles/7c3dca006eba7d#%E7%94%A8%E8%AA%9E)

[レンダリングとマウントの違い](https://zenn.dev/link/comments/1da64b98211250)

## どうするか

これも先人の有用な解決方法があり、key propを使う方法がよさそうだと感じた

[親から渡ってきた props を「あえて」useState の初期値に設定してみる](https://zenn.dev/counterworks/articles/putting-props-to-use-state)

[useState の初期値 ―― 変化する Props の値を固定する](https://zenn.dev/yumemi_inc/articles/react-initial-state-take-advantage)

### 「key Propを使った方法」の本質

keyとして毎回違う値を渡すと再マウントが起こるため

[小手先に見えるテクニックでも、実はReact的に考えられる](https://zenn.dev/uhyo/articles/react-key-techniques)

方法としてはuseEffectを使うやり方もあるがuseEffectは外部システムとの同期に使うというReactの哲学から外れてしまう

[そのエフェクトは不要かも](https://ja.react.dev/learn/you-might-not-need-an-effect)
