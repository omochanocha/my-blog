import { client } from '@/lib/microcms-ts';

import { ArticleList } from '../components/ArticleList';

const Page: React.FC = async () => {
  const contents = await client.getAllContents({
    endpoint: 'blogs',
    queries: { orders: '-publishedAt' },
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
