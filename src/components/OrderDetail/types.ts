/** OrderDetail 组件 Props */
export interface OrderDetailProps {
  order: {
    id: string;
    status: string;
    subtotal: number;
    discount: number;
    total: number;
    shippingAddress: string;
    createdAt: string | Date;
    items: Array<{
      quantity: number;
      unitPrice: number;
      product: {
        name: string;
        slug: string;
        images: string;
      };
    }>;
  };
}
