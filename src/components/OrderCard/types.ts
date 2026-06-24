/** OrderCard 组件 Props */
export interface OrderCardProps {
  order: {
    id: string;
    status: string;
    total: number;
    subtotal: number;
    discount: number;
    createdAt: string | Date;
    items: Array<{
      quantity: number;
      product: { name: string; slug: string };
    }>;
  };
}
