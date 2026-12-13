import { notFound } from 'next/navigation';

import { getAllPosts, getPost } from '@/lib/posts';
import { toLeadingText } from '@/lib/text';

import { ArticleDetail } from '../components/ArticleDetail';

import type { Metadata } from 'next';

// generateStaticParams に無い slug は 404 にする
export const dynamicParams = false;

/**
 * この関数で動的ルーティング時のパスとなる文字列を生成している
 * @returns は次のようになる
 * const paths = [
 *  {postId: "1"},
 *  {postId: "2"},
 *  {postId: "abc3"}
 * ]
 */
export const generateStaticParams = (): {
  postId: string;
}[] => {
  return getAllPosts().map(({ id }) => ({ postId: id }));
};

type Props = {
  params: { postId: string };
};

export const generateMetadata = ({ params: { postId } }: Props): Metadata => {
  const post = getPost(postId);
  if (post == null) notFound();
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
const Page: React.FC<Props> = ({
  // ここをparamsだけにするとpostIdは44行目のように取得することになる
  params: { postId },
}) => {
  // const { postId } = params;
  const post = getPost(postId);

  if (post == null) {
    notFound();
  }

  return <ArticleDetail post={post} />;
};

export default Page;
