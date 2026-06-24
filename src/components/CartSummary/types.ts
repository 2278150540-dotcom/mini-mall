/** CartSummary 组件 Props */
export interface CartSummaryProps {
  items: Array<{
    quantity: number;
    product: { price: number };
  }>;
}
