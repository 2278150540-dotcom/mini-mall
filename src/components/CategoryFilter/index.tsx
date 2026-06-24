"use client";

/**
 * 分类筛选组件
 * 显示所有分类，点击切换筛选
 */
import Link from "next/link";
import type { CategoryFilterProps } from "./types";

export function CategoryFilter({ categories, selected }: CategoryFilterProps) {
  return (
    <div className="space-y-1">
      {/* 全部商品 */}
      <Link
        href="/products"
        className={`block rounded-lg px-3 py-2 text-sm transition ${
          !selected
            ? "bg-blue-50 text-blue-700 font-medium"
            : "text-gray-600 hover:bg-gray-100"
        }`}
      >
        全部分类
      </Link>

      {/* 分类列表 */}
      {categories.map((cat) => (
        <Link
          key={cat.slug}
          href={`/products?category=${cat.slug}`}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
            selected === cat.slug
              ? "bg-blue-50 text-blue-700 font-medium"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <span>{cat.name}</span>
          {cat._count && (
            <span className={`text-xs rounded-full px-2 py-0.5 ${
              selected === cat.slug
                ? "bg-blue-100 text-blue-600"
                : "bg-gray-100 text-gray-500"
            }`}>
              {cat._count.products}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}
