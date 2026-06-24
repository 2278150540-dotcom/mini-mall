// 商品列表页 — Server Component，从 URL 参数获取搜索/分类/分页
import { getProducts } from "@/actions/products";
import { getCategories } from "@/actions/categories";
import { ProductGrid } from "@/components/ProductGrid";
import { SearchBar } from "@/components/SearchBar";
import { CategoryFilter } from "@/components/CategoryFilter";
import { Pagination } from "@/components/Pagination";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";
  const category = params.category ?? "";
  const page = Number(params.page) || 1;

  // 并行查询商品和分类
  const [{ products, total, totalPages }, categories] = await Promise.all([
    getProducts({ query, category, page }),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* 页面标题 */}
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        {query ? `搜索："${query}"` : "全部商品"}
      </h1>

      <div className="flex gap-8">
        {/* 左侧：分类筛选 */}
        <aside className="hidden w-48 shrink-0 lg:block">
          <h3 className="mb-3 text-sm font-medium text-gray-900">商品分类</h3>
          <CategoryFilter
            categories={categories.map((c) => ({
              name: c.name,
              slug: c.slug,
              _count: { products: c._count.products },
            }))}
            selected={category}
          />
        </aside>

        {/* 右侧：搜索 + 商品列表 */}
        <div className="flex-1 min-w-0">
          {/* 搜索栏 */}
          <div className="mb-6">
            <SearchBar defaultValue={query} />
          </div>

          {/* 结果统计 */}
          <p className="mb-4 text-sm text-gray-500">
            共 {total} 件商品
            {query && ` 匹配"${query}"`}
            {category && ` 分类筛选`}
          </p>

          {/* 商品网格 */}
          <ProductGrid products={products} />

          {/* 分页 */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            basePath={`/products${query ? `?q=${encodeURIComponent(query)}` : ""}${category ? `${query ? "&" : "?"}category=${category}` : ""}`}
          />
        </div>
      </div>
    </div>
  );
}
