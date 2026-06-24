/** OrderTable 组件 Props */
export interface OrderTableProps {
  orders: Array<{
    id: string;
    status: string;
    subtotal: number;
    discount: number;
    total: number;
    createdAt: string | Date;
    user: { name: string; email: string };
    items: Array<{
      quantity: number;
      product: { name: string; slug: string; images: string };
    }>;
  }>;
  /** 当前筛选的状态 */
  filterStatus?: string;
}
