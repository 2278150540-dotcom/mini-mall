/**
 * 后台分类管理 — 列表 + 新增/编辑/删除
 * Server Component：加载分类数据 → Client 表单
 */
import { getAdminCategories } from "@/actions/admin";
import { CategoryForm } from "@/components/CategoryForm";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">分类管理</h1>
      <CategoryForm categories={categories} />
    </div>
  );
}
