import { formatDate } from '@/lib/date';

import styles from '../page.module.css';
import { CategoryList } from './CategoryList';
import { ParseAndHighlight } from './ParseAndHighlight';
import { Toc } from './Toc';

import type { Blog } from '../../types/blog';

type Props = {
  post: Blog;
};

export const ArticleDetail: React.FC<Props> = ({ post }) => {
  return (
    <article className="mx-auto w-full max-w-5xl">
      <h1 className="text-2xl font-bold md:text-3xl">{post.title}</h1>
      <div className="mt-8 flex gap-x-3 text-gray-500">
        <p>{formatDate(post.publishedAt ?? post.createdAt)}</p>
        <p>更新：{formatDate(post.updatedAt)}</p>
      </div>
      {post.categories != null && post.categories.length > 0 && (
        <div className="mt-3">
          <CategoryList categories={post.categories} />
        </div>
      )}
      <div className="gap-x-10 md:grid md:grid-cols-[calc(100%-200px-2.5rem),200px]">
        <Toc rawHtml={post.content} />
        <div className={`${styles['prose']} mt-14`}>{ParseAndHighlight(post.content)}</div>
      </div>
    </article>
  );
};
