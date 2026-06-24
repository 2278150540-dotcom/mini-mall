// 商品详情页 — Server Component
import { getProductBySlug } from "@/actions/products";
import { ProductDetail } from "@/components/ProductDetail";
import { notFound } from "next/navigation";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <ProductDetail
        product={{
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          images: product.images,
          category: product.category,
        }}
      />
    </div>
  );
}
