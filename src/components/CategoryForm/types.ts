/** CategoryForm 组件 Props */
export interface CategoryFormProps {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    _count?: { products: number };
  }>;
}
