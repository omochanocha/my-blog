import { getAllPosts } from '@/lib/posts';

import { ArticleList } from '../components/ArticleList';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '記事一覧',
  alternates: { canonical: '/articles' },
};

const Page: React.FC = () => {
  const contents = getAllPosts();
  return (
    <>
      <div>
        <ArticleList contents={contents} />
      </div>
    </>
  );
};

export default Page;
