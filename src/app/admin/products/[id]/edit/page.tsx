/**
 * 后台编辑商品
 * Server Component：加载商品数据 + 分类列表 → Client 表单
 */
import { getAdminProductById } from "@/actions/admin";
import { getCategories } from "@/actions/categories";
import { ProductForm } from "@/components/ProductForm";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">编辑商品</h1>
      <div className="max-w-2xl">
        <ProductForm product={product} categories={categories} />
      </div>
    </div>
  );
}
