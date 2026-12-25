import { readFileSync } from 'node:fs';
import path from 'node:path';

import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';

import { SITE_NAME } from '@/const';
import { getAllPosts, getPost } from '@/lib/posts';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// page.tsx の設定は画像のルートには効かないので、ここでも指定してビルド時に全記事分を生成する
export const dynamicParams = false;

export const generateStaticParams = (): { postId: string }[] =>
  getAllPosts().map(({ id }) => ({ postId: id }));

// ノイズ入りのグラデーションは CSS で描けないので、文字の無い背景を画像で持つ
const BACKGROUND = `data:image/png;base64,${readFileSync(
  path.join(process.cwd(), 'assets/og-background.png'),
  'base64',
)}`;

/** 日本語フォントは全体だと数 MB あるので、画像に使う文字だけのサブセットを取得する */
const loadFont = async (text: string): Promise<ArrayBuffer> => {
  const cssResponse = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(text)}`,
  );
  const url = /src: url\((.+?)\) format\('truetype'\)/.exec(await cssResponse.text())?.[1];
  if (url == null) throw new Error(`OGP 画像のフォントを取得できません: ${cssResponse.status}`);

  const fontResponse = await fetch(url);
  if (!fontResponse.ok) {
    throw new Error(`OGP 画像のフォントを取得できません: ${fontResponse.status}`);
  }
  return fontResponse.arrayBuffer();
};

type Props = { params: { postId: string } };

const Image = async ({ params: { postId } }: Props): Promise<ImageResponse> => {
  const post = getPost(postId);
  if (post == null) notFound();

  // 文字の色は globals.css のダークモードの --foreground に合わせている
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '80px 80px 56px',
          backgroundImage: `url(${BACKGROUND})`,
          color: 'hsl(33, 100%, 96%)',
        }}
      >
        <div
          style={{
            display: 'block',
            fontSize: 68,
            lineHeight: 1.2,
            lineClamp: 4,
            wordBreak: 'break-word',
          }}
        >
          {post.title}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: 40 }}>{SITE_NAME}</div>
      </div>
    ),
    {
      ...size,
      // … は lineClamp で省略されたときに使う
      fonts: [{ name: 'Noto Sans JP', data: await loadFont(`${post.title}${SITE_NAME}…`) }],
    },
  );
};

export default Image;
