import { notFound } from 'next/navigation';

import { client } from '@/lib/microcms-ts';

import { ArticleList } from '../../components/ArticleList';

// キャッシュを利用しない(SSR)、> 1でstatic renderingになる
// export const revalidate = 0;

/**
 * この関数で動的ルーティング時のパスとなる文字列を生成している
 * @returns は次のようになる
 * const paths = [
 *  {categoryId: "1"},
 *  {categoryId: "2"},
 *  {categoryId: "abc3"}
 * ]
 */
export const generateStaticParams = async (): Promise<
  {
    categoryId: string;
  }[]
> => {
  // generateStaticParams関数内でfetchリクエストによりコンテンツを取得した場合はそのリクエストは自動的にメモ化される
  // 今回は違う
  const categories = await client.getAllContents({
    endpoint: 'categories',
    queries: { fields: ['id'] },
  });

  return categories.map(({ id }) => ({ categoryId: id }));
};

type Props = {
  params: { categoryId: string };
};

/**
 *
 * @param paramsにはgenerateStaticParams関数が返すpaths配列の中のこのページのpostIdが入る
 * @returns JSX
 */
const Page: React.FC<Props> = async ({
  // ここをparamsだけにするとcategoryIdは44行目のように取得することになる
  params: { categoryId },
}) => {
  // const { categoryId } = params;
  const contents = await client.getAllContents({
    endpoint: 'blogs',
    queries: { filters: `categories[contains]${categoryId}`, orders: '-publishedAt' },
  });

  if (contents.length === 0) {
    notFound();
  }

  // filters で絞り込んだので、どの記事も{categoryId}を持っている。先頭の記事から名前を取れば足りる
  const categoryName = contents[0]?.categories?.find(
    (category) => category.id === categoryId,
  )?.name;

  return (
    <div className="flex flex-col justify-center">
      <p className="text-2xl font-bold">カテゴリ：{categoryName}</p>
      <ArticleList contents={contents} />
    </div>
  );
};

export default Page;
