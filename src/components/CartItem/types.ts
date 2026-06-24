/** CartItem 组件 Props */
export interface CartItemProps {
  item: {
    id: string;
    quantity: number;
    product: {
      slug: string;
      name: string;
      price: number;
      stock: number;
      images: string;
      isActive: boolean;
    };
  };
  /** 数量变更回调 */
  onChangeQuantity: (cartItemId: string, quantity: number) => void;
  /** 移除回调 */
  onRemove: (cartItemId: string) => void;
  /** 是否正在提交中 */
  disabled?: boolean;
}
