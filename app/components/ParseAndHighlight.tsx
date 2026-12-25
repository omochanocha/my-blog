import hljs from 'highlight.js/lib/common';
import parse, { domToReact, type Element, type Text } from 'html-react-parser';
import Image from 'next/image';
import Link from 'next/link';

import { isElement, isText } from '@/lib/typeGuard';

import HighlightCode from './HighlightCode';

export const ParseAndHighlight = (
  rawHtml: string,
): string | React.JSX.Element | React.JSX.Element[] => {
  return parse(rawHtml, {
    replace: (domNode) => {
      // コードブロックじゃない場合はそのまま
      if (!isElement(domNode)) return;

      // aタグの処理
      if (domNode.name === 'a') {
        if (domNode.attribs['href'] == null) return;
        // 外部リンク(http/https)は触らない
        if (domNode.attribs['href'].startsWith('http')) {
          return;
        }
        // それ以外はLinkタグに置き換える。
        const children = domNode.children.filter(
          // childrenの型をElement | Textとする
          (node): node is Element | Text => isElement(node) || isText(node),
        );
        return <Link href={domNode.attribs['href']}>{domToReact(children)}</Link>;
      }

      // 画像の処理
      if (domNode.name === 'img') {
        const atr = domNode.attribs;
        // next/image は width/height 必須なので、無ければ元の img のまま出す
        if (atr['src'] == null || atr['width'] == null || atr['height'] == null) return;
        return (
          <Image
            src={atr['src']}
            alt={atr['alt'] ?? ''}
            width={Number(atr['width'])}
            height={Number(atr['height'])}
          ></Image>
        );
      }

      // インラインコードの処理
      if (domNode.name === 'code') {
        if (!isText(domNode.firstChild)) return;
        const code = domNode.firstChild.data;

        return <code>{parse(hljs.highlightAuto(code).value)}</code>;
      }

      // コードブロックの処理
      if (domNode.name === 'pre') {
        const dataFileName = domNode.attribs['data-filename'];
        if (!isElement(domNode.firstChild)) return;
        const codeElement =
          dataFileName != null ? domNode.firstChild.firstChild : domNode.firstChild;
        if (!isElement(codeElement)) return;
        if (!isText(codeElement.firstChild)) return;

        // marked はコードの末尾に改行を足すので1つ外す
        const code = codeElement.firstChild.data.replace(/\n$/, '');

        const language =
          codeElement.attribs['class'] != null
            ? codeElement.attribs['class'].replace('language-', '')
            : '';

        return <HighlightCode hlc={{ code, language, dataFileName }} />;
      }

      return;
    },
  });
};
