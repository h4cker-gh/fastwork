// Made by Hexo
export type CreateCategoryInput = {
  name: string;
};

export type CategoryItem = {
  id: string;
  name: string;
  votes: number;
};

export type CategoryList = {
  categories: CategoryItem[];
};
