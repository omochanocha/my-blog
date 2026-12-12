import { client } from '@/lib/microcms-ts';

import { ArticleList } from '../components/ArticleList';

import type { Metadata } from 'next';

// デプロイ後に公開した記事も載るよう、1時間ごとに再生成する
export const revalidate = 3600;

export const metadata: Metadata = {
  title: '記事一覧',
  alternates: { canonical: '/articles' },
};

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
