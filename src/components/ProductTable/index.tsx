"use client";

/**
 * 商品管理表格 — 列表展示 + 操作按钮
 * Client Component：需要编辑/删除交互
 */
import { useState } from "react";
import Link from "next/link";
import { deleteProduct } from "@/actions/admin";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { EditIcon, Trash2Icon, PlusIcon, EyeOffIcon } from "lucide-react";
import toast from "react-hot-toast";
import type { ProductTableProps } from "./types";

export function ProductTable({ products }: ProductTableProps) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确定删除「${name}」？此操作不可撤销。`)) return;

    setDeleting(id);
    const result = await deleteProduct(id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("商品已删除");
    }
    setDeleting(null);
  };

  return (
    <div>
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">共 {products.length} 个商品</p>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 transition"
        >
          <PlusIcon size={14} />
          新增商品
        </Link>
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                商品名称
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                分类
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                价格
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                库存
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                状态
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition"
              >
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">
                    {product.name}
                  </div>
                  <div className="text-xs text-gray-400 truncate max-w-[200px]">
                    {product.description}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {(product.category as { name: string }).name}
                </td>
                <td className="px-4 py-3 text-right font-medium text-red-600">
                  {formatPrice(product.price)}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`font-medium ${
                      product.stock <= 10 ? "text-amber-600" : "text-gray-700"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {product.isActive ? (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
                      在售
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                      <EyeOffIcon size={10} />
                      已下架
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 transition"
                    >
                      <EditIcon size={12} />
                      编辑
                    </Link>
                    <button
                      onClick={() => handleDelete(product.id, product.name)}
                      disabled={deleting === product.id}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50 transition"
                    >
                      <Trash2Icon size={12} />
                      {deleting === product.id ? "删除中…" : "删除"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400">
                  暂无商品
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
