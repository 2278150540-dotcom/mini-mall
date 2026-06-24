/**
 * 后台新增商品
 * Server Component：加载分类列表 → Client 表单
 */
import { getCategories } from "@/actions/categories";
import { ProductForm } from "@/components/ProductForm";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">新增商品</h1>
      <div className="max-w-2xl">
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
