import { getList } from '@/lib/microcms-ts';

import { PER_PAGE } from '../const';
import { ArticleList } from './components/ArticleList';
import { PaginationWrapper } from './components/PaginationWrapper';

type Props = {
  // searchParams: ReadonlyURLSearchParams;
  // クエリ文字列は文字列で届き、?page=1&page=2 のように重ねると配列になる
  searchParams: {
    page?: string | string[];
  };
};

const Home: React.FC<Props> = async ({ searchParams }) => {
  const pageNum = Number(searchParams.page);
  // 未指定や ?page=abc、?page=0 のような不正値は1ページ目にする
  const currentPageNum = Number.isInteger(pageNum) && pageNum >= 1 ? pageNum : 1;

  const { contents, totalCount } = await getList({
    offset: (currentPageNum - 1) * PER_PAGE,
    limit: PER_PAGE,
    orders: '-publishedAt',
  });

  // const { contents: contents_categories } = await getListCategories();

  return (
    <div className="flex flex-col justify-center">
      <p className="text-2xl font-bold">新着記事</p>
      <ArticleList contents={contents} />
      <PaginationWrapper totalCount={totalCount} currentPageNum={currentPageNum} />
      {/* <p className="text-2xl font-bold">カテゴリー</p>
      {contents_categories.map((category) => (
        <p key={category.id}>{category.name}</p>
      ))} */}
    </div>
  );
};

export default Home;
