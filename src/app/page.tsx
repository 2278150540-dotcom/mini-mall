// Mini Mall 首页 — Server Component
import Link from "next/link";
import { getFeaturedProducts } from "@/actions/products";
import { ProductCard } from "@/components/ProductCard";

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      {/* Hero 区域 */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
          欢迎来到 Mini Mall
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500">
          微型电商平台，简洁购物体验
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/products"
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
          >
            浏览商品
          </Link>
          <Link
            href="/auth/register"
            className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            立即注册
          </Link>
        </div>
      </div>

      {/* 推荐商品 */}
      {featuredProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="mb-6 text-xl font-bold text-gray-900">新品推荐</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
