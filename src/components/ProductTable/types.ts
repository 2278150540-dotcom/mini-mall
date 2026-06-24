/** ProductTable 组件 Props */
export interface ProductTableProps {
  products: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    isActive: boolean;
    category: { name: string };
    _count?: { orderItems: number; cartItems: number };
  }>;
}
