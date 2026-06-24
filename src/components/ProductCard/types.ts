/** ProductCard 组件 Props */
export interface ProductCardProps {
  product: {
    slug: string;
    name: string;
    price: number;
    images: string; // JSON 字符串数组
    category?: {
      name: string;
      slug: string;
    } | null;
  };
}
