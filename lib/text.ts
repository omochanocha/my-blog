/** 記事本文の HTML から、コードを除いたプレーンテキストを先頭 maxLength 文字だけ取り出す */
export const toLeadingText = (html: string, maxLength: number): string => {
  const text = html
    .replace(/<(?:pre|code)[^>]*>[\s\S]*?<\/(?:pre|code)>/gi, '')
    // 見出しや段落の境目で文がつながらないよう、ブロック要素の終わりだけ空白にする
    .replace(/<\/(?:p|h[1-6]|li|blockquote|div|figcaption|td|th)>|<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
};
