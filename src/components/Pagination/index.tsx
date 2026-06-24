"use client";

/**
 * 分页组件
 * 上一页 / 页码 / 下一页
 */
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { PaginationProps } from "./types";

export function Pagination({
  currentPage,
  totalPages,
  basePath = "/products",
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  // 生成可见页码（当前页前后各 2 页）
  const visiblePages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let i = start; i <= end; i++) {
    visiblePages.push(i);
  }

  // 构建带参数的分页链接，保留已有查询参数
  const pageLink = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    return `${basePath}?${params.toString()}`;
  };

  return (
    <nav className="flex items-center justify-center gap-1 mt-8">
      {/* 上一页 */}
      {currentPage > 1 ? (
        <Link
          href={pageLink(currentPage - 1)}
          className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 transition"
        >
          <ChevronLeftIcon size={16} />
          上一页
        </Link>
      ) : (
        <span className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-300 cursor-not-allowed">
          <ChevronLeftIcon size={16} />
          上一页
        </span>
      )}

      {/* 页码 */}
      {visiblePages.map((page) => (
        <Link
          key={page}
          href={pageLink(page)}
          className={`rounded-lg px-3 py-2 text-sm transition ${
            page === currentPage
              ? "bg-blue-600 text-white font-medium"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {page}
        </Link>
      ))}

      {/* 下一页 */}
      {currentPage < totalPages ? (
        <Link
          href={pageLink(currentPage + 1)}
          className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 transition"
        >
          下一页
          <ChevronRightIcon size={16} />
        </Link>
      ) : (
        <span className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-300 cursor-not-allowed">
          下一页
          <ChevronRightIcon size={16} />
        </span>
      )}
    </nav>
  );
}
