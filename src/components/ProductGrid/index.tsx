/**
 * 商品网格布局组件
 * 响应式网格：移动端 1 列，平板 2 列，桌面 4 列
 */
import { ProductCard } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import type { ProductGridProps } from "./types";

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return <EmptyState message="暂无商品" />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}
