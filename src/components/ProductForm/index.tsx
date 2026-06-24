"use client";

/**
 * 商品表单 — 新增/编辑商品
 * Client Component：表单交互 + 图片预览
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "@/actions/admin";
import toast from "react-hot-toast";
import type { ProductFormProps } from "./types";

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!product;

  // 解析已有图片用于预览
  const existingImages: string[] = product?.images
    ? (() => {
        try {
          return JSON.parse(product.images) as string[];
        } catch {
          return [];
        }
      })()
    : [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const result = isEdit
      ? await updateProduct(product!.id, formData)
      : await createProduct(formData);

    if (result?.error) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }

    toast.success(isEdit ? "商品已更新" : "商品已创建");
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 基本信息 */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-4">
        <h3 className="text-sm font-medium text-gray-900">基本信息</h3>

        {/* 名称 */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            商品名称 <span className="text-red-500">*</span>
          </label>
          <input
            name="name"
            required
            defaultValue={product?.name ?? ""}
            maxLength={100}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
          />
        </div>

        {/* 描述 */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            商品描述 <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            required
            defaultValue={product?.description ?? ""}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none resize-none"
          />
        </div>

        {/* 价格 + 库存 */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              价格 (¥) <span className="text-red-500">*</span>
            </label>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              required
              defaultValue={product?.price ?? ""}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              库存 <span className="text-red-500">*</span>
            </label>
            <input
              name="stock"
              type="number"
              step="1"
              min="0"
              required
              defaultValue={product?.stock ?? ""}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
            />
          </div>
        </div>

        {/* 分类 */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            商品分类 <span className="text-red-500">*</span>
          </label>
          <select
            name="categoryId"
            required
            defaultValue={product?.categoryId ?? ""}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
          >
            <option value="" disabled>
              请选择分类
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 图片 */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-4">
        <h3 className="text-sm font-medium text-gray-900">商品图片</h3>
        <p className="text-xs text-gray-400">
          输入图片 URL，多个 URL 用逗号或换行分隔
        </p>
        <textarea
          name="images"
          defaultValue={existingImages.join("\n")}
          rows={3}
          placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none resize-none"
        />

        {/* 图片预览 */}
        {existingImages.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {existingImages.map((url, i) => (
              <img
                key={i}
                src={url}
                alt={`预览 ${i + 1}`}
                className="h-16 w-16 rounded-lg border object-cover"
              />
            ))}
          </div>
        )}
      </div>

      {/* 上架状态 */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-4">
        <h3 className="text-sm font-medium text-gray-900">状态</h3>
        <label className="flex items-center gap-2 cursor-pointer">
          {/* hidden input 确保未选中时发送 "false" */}
          <input type="hidden" name="isActive" value="false" />
          <input
            name="isActive"
            type="checkbox"
            value="true"
            defaultChecked={product?.isActive ?? true}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-600">上架（对顾客可见）</span>
        </label>
      </div>

      {/* 提交按钮 */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {submitting ? "保存中…" : isEdit ? "保存修改" : "创建商品"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition"
        >
          取消
        </button>
      </div>
    </form>
  );
}
