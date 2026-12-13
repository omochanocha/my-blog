import { notFound } from 'next/navigation';

import { getAllCategories, getPostsByCategory } from '@/lib/posts';

import { ArticleList } from '../../components/ArticleList';

// 記事の無いカテゴリは 404 にする
export const dynamicParams = false;

/**
 * この関数で動的ルーティング時のパスとなる文字列を生成している
 * @returns は次のようになる
 * const paths = [
 *  {categoryId: "1"},
 *  {categoryId: "2"},
 *  {categoryId: "abc3"}
 * ]
 */
export const generateStaticParams = (): {
  categoryId: string;
}[] => {
  return getAllCategories().map(({ id }) => ({ categoryId: id }));
};

type Props = {
  params: { categoryId: string };
};

/**
 *
 * @param paramsにはgenerateStaticParams関数が返すpaths配列の中のこのページのpostIdが入る
 * @returns JSX
 */
const Page: React.FC<Props> = ({
  // ここをparamsだけにするとcategoryIdは44行目のように取得することになる
  params: { categoryId },
}) => {
  // const { categoryId } = params;
  const contents = getPostsByCategory(categoryId);

  if (contents.length === 0) {
    notFound();
  }

  // 絞り込んだので、どの記事も{categoryId}を持っている。先頭の記事から名前を取れば足りる
  const categoryName = contents[0]?.categories.find((category) => category.id === categoryId)?.name;

  return (
    <div className="flex flex-col justify-center">
      <p className="text-2xl font-bold">カテゴリ：{categoryName}</p>
      <ArticleList contents={contents} />
    </div>
  );
};

export default Page;
