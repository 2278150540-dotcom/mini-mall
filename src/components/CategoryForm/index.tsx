"use client";

/**
 * 分类管理表单 — 新增/编辑分类
 * Client Component：需要内联编辑交互
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCategory, updateCategory, deleteCategory } from "@/actions/admin";
import { EditIcon, Trash2Icon, PlusIcon, CheckIcon, XIcon } from "lucide-react";
import toast from "react-hot-toast";
import type { CategoryFormProps } from "./types";

export function CategoryForm({ categories: initialCategories }: CategoryFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 新增分类
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const result = await createCategory(formData);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("分类已创建");
      setShowCreate(false);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    }
    setSubmitting(false);
  };

  // 编辑分类
  const handleUpdate = async (id: string, e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const result = await updateCategory(id, formData);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("分类已更新");
      setEditingId(null);
      router.refresh();
    }
    setSubmitting(false);
  };

  // 删除分类
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确定删除分类「${name}」？此操作不可撤销。`)) return;

    setDeletingId(id);
    const result = await deleteCategory(id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("分类已删除");
      router.refresh();
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-4">
      {/* 顶部操作 */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">共 {categories.length} 个分类</p>
        {!showCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 transition"
          >
            <PlusIcon size={14} />
            新增分类
          </button>
        )}
      </div>

      {/* 新增表单 */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              name="name"
              required
              maxLength={50}
              placeholder="分类名称"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
            />
            <input
              name="description"
              placeholder="分类描述（选填）"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <CheckIcon size={12} />
              {submitting ? "保存中…" : "保存"}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 transition"
            >
              <XIcon size={12} />
              取消
            </button>
          </div>
        </form>
      )}

      {/* 分类列表 */}
      <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                分类名称
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                Slug
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                描述
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">
                商品数
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => {
              const isEditing = editingId === cat.id;
              const productCount = (cat as { _count?: { products: number } })._count?.products ?? 0;

              return (
                <tr
                  key={cat.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition"
                >
                  {isEditing ? (
                    <td colSpan={5} className="px-4 py-3">
                      <form
                        onSubmit={(e) => handleUpdate(cat.id, e)}
                        className="flex items-center gap-3"
                      >
                        <input
                          name="name"
                          required
                          maxLength={50}
                          defaultValue={cat.name}
                          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                        />
                        <input
                          name="description"
                          defaultValue={cat.description ?? ""}
                          placeholder="描述（选填）"
                          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition"
                        >
                          <CheckIcon size={12} />
                          保存
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-600 hover:bg-gray-50 transition"
                        >
                          <XIcon size={12} />
                          取消
                        </button>
                      </form>
                    </td>
                  ) : (
                    <>
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-900">{cat.name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <code className="text-xs bg-gray-50 rounded px-1.5 py-0.5 text-gray-500">
                          {cat.slug}
                        </code>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 max-w-[200px] truncate">
                        {cat.description ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-600">
                        {productCount}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingId(cat.id)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 transition"
                          >
                            <EditIcon size={12} />
                            编辑
                          </button>
                          <button
                            onClick={() => handleDelete(cat.id, cat.name)}
                            disabled={deletingId === cat.id}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50 transition"
                          >
                            <Trash2Icon size={12} />
                            {deletingId === cat.id ? "删除中…" : "删除"}
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}

            {categories.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400">
                  暂无分类
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
