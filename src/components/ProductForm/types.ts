/** ProductForm 组件 Props */
export interface ProductFormProps {
  /** 编辑时传入已有商品数据，不传则为新增 */
  product?: {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    images: string;
    categoryId: string;
    isActive: boolean;
  } | null;
  /** 可选分类列表 */
  categories: Array<{ id: string; name: string }>;
}
