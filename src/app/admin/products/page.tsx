/**
 * 后台商品管理 — 商品列表
 * Server Component：数据查询 + Client 表格
 */
import { getAdminProducts } from "@/actions/admin";
import { ProductTable } from "@/components/ProductTable";

export default async function AdminProductsPage() {
  const { products } = await getAdminProducts();

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">商品管理</h1>
      <ProductTable products={products} />
    </div>
  );
}
