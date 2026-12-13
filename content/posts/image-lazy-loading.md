---
title: "画像の読み込みを遅延する方法"
publishedAt: 2025-04-03T11:30:00.000Z
updatedAt: 2026-05-10T13:20:43.400Z
categories: [html, css, javascript]
---

## はじめに

画像をimgタグでそのまま読み込むとeager loadingになってしまい、ページのレンダリング時にビューポートの外（ディスプレイ外のページ最下部など）にある画像でも読み込むようになる

そうすると画像の読み込みに時間がかかりページのレンダリングが遅れてしまうので対策を紹介する

## loading="lazy"を使う

imgタグに`loading`属性を`"lazy"`にしたものを設定する、ちなみに何も設定しないと"eager"になる

```html
<img src="" alt="" width="" height="" loading="lazy" />
```

## CSSでbackground-imageに指定した画像も遅延する方法

jsの`Intersection Observer API`を使ってビューポート内に対象の要素が入ったらクラスを追加し、そのクラスに対して`background-image`を設定する

```css
.sample {
  /* 画像以外のcssを書く */
  background-size: cover;
}
.sample.loaded {
  background-image: url("画像のURL");
}
```
