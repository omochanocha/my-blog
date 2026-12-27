---
title: "開発環境紹介する2026"
publishedAt: 2026-05-08T10:50:36.291Z
updatedAt: 2026-05-14T18:25:03.500Z
categories: [misc]
---

## OS

基本的にWSL2でUbuntu、稀にWindowsを使うこともあります

## エディタ

VS Code

## ターミナル

普段はVS Codeの統合ターミナルでbashを使い、稀にWindows Terminalを使うこともあります

### Starship

ターミナルのプロンプトの部分をいい感じに見やすくするのに使ってます

## パッケージマネージャー

以前はasdfを使っていましたが最近miseに乗り換えました

miseは最初asdfと比較してパフォーマンスがよいことが売りでしたがasdfも最近goで実装されたバージョンが出て、miseとあまり変わらないようです

## Git関連

### Github CLI（gh）

CLIでgithubの操作をするためのツール

PRやIssueの作成、削除、完了などをターミナルで操作できるのでプッシュした後ブラウザを開いて...といった操作が不要になります

### ghq

リポジトリ管理のためのツール

ghqでクローンしたリポジトリは**どこでクローンしても**`/Users/username/github.com/`に配置されます（変えることももちろんできます）

いちいち`~/`に戻ってクローンして...といったことが不要になるので便利です

### fzf

ファジーファインダーの一種でghqで管理しているリポジトリをあいまい検索できるツール

例えばreactと打てばreactがパスに入っているリポジトリを検索でき、どこにいてもそのディレクトリにcdできます

## 参考サイト

[モテるGit管理 (gh, ghq, git-cz, lazygit)](https://zenn.dev/mozumasu/articles/mozumasu-lazy-git)
