/** CategoryFilter 组件 Props */
export interface CategoryFilterProps {
  categories: Array<{
    name: string;
    slug: string;
    _count?: { products: number };
  }>;
  /** 当前选中的分类 slug */
  selected?: string;
}
