import { notFound } from 'next/navigation';

import { client, getDetail } from '@/lib/microcms-ts';
import { toLeadingText } from '@/lib/text';

import { ArticleDetail } from '../components/ArticleDetail';

import type { Metadata } from 'next';

// キャッシュを利用しない(SSR)、> 1でstatic renderingになる
// export const revalidate = 0;

/**
 * この関数で動的ルーティング時のパスとなる文字列を生成している
 * @returns は次のようになる
 * const paths = [
 *  {postId: "1"},
 *  {postId: "2"},
 *  {postId: "abc3"}
 * ]
 */
export const generateStaticParams = async (): Promise<
  {
    postId: string;
  }[]
> => {
  // generateStaticParams関数内でfetchリクエストによりコンテンツを取得した場合はそのリクエストは自動的にメモ化される
  // 今回は違う
  const blogs = await client.getAllContents({ endpoint: 'blogs', queries: { fields: ['id'] } });

  return blogs.map(({ id }) => ({ postId: id }));
};

type Props = {
  params: { postId: string };
};

export const generateMetadata = async ({ params: { postId } }: Props): Promise<Metadata> => {
  const post = await getDetail(postId);
  const description = toLeadingText(post.content, 120);

  return {
    title: post.title,
    description,
    alternates: { canonical: `/${postId}` },
    openGraph: { type: 'article', title: post.title, description, url: `/${postId}` },
  };
};

/**
 *
 * @param paramsにはgenerateStaticParams関数が返すpaths配列の中のこのページのpostIdが入る
 * @returns JSX
 */
const Page: React.FC<Props> = async ({
  // ここをparamsだけにするとpostIdは44行目のように取得することになる
  params: { postId },
}) => {
  // const { postId } = params;
  const post = await getDetail(postId);

  if (post == null) {
    notFound();
  }

  return <ArticleDetail post={post} />;
};

export default Page;
