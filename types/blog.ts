export type Category = {
  id: string;
  name: string;
};

//ブログの型定義
export type Blog = {
  id: string;
  title: string;
  content: string;
  categories: Category[];
  publishedAt: string;
  updatedAt: string;
};
