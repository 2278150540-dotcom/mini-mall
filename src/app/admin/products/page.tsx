/**
 * 后台商品管理 — 商品列表
 * Server Component：数据查询 + Client 表格 + 分页
 */
import { getAdminProducts } from "@/actions/admin";
import { ProductTable } from "@/components/ProductTable";
import { Pagination } from "@/components/Pagination";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; category?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const { products, totalPages, currentPage } = await getAdminProducts({
    page,
    query: params.query,
    category: params.category,
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">商品管理</h1>
      <ProductTable products={products} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/admin/products"
        searchParams={{ ...(params.query ? { query: params.query } : {}), ...(params.category ? { category: params.category } : {}) }}
      />
    </div>
  );
}
