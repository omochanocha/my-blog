import { getList } from '@/lib/microcms-ts';

import { ArticleList } from '../components/ArticleList';

const Page: React.FC = async () => {
  const { contents } = await getList({
    orders: '-publishedAt',
  });
  return (
    <>
      <div>
        <ArticleList contents={contents} />
      </div>
    </>
  );
};

export default Page;
