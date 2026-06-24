/**
 * 商品卡片组件
 * 展示商品缩略图、名称、价格，点击跳转详情
 */
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import type { ProductCardProps } from "./types";

export function ProductCard({ product }: ProductCardProps) {
  // 解析首张图片 URL
  const images: string[] = (() => {
    try {
      return JSON.parse(product.images);
    } catch {
      return [];
    }
  })();
  const firstImage = images[0] ?? "";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition overflow-hidden"
    >
      {/* 商品图片 */}
      <div className="aspect-square bg-gray-50 overflow-hidden">
        {firstImage ? (
          <img
            src={firstImage}
            alt={product.name}
            className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">
            <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* 商品信息 */}
      <div className="p-4">
        {/* 分类标签 */}
        {product.category && (
          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            {product.category.name}
          </span>
        )}
        <h3 className="mt-2 text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition">
          {product.name}
        </h3>
        <p className="mt-2 text-lg font-bold text-red-600">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
