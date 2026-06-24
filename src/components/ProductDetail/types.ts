/** ProductDetail 组件 Props */
export interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    images: string;
    category?: {
      name: string;
      slug: string;
    } | null;
  };
}
