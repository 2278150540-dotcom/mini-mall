"use client";

/**
 * 商品详情展示组件
 * 图片切换、价格、描述、加入购物车按钮
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/lib/utils";
import { ShoppingCartIcon, ChevronLeftIcon, ChevronRightIcon, CheckIcon } from "lucide-react";
import type { ProductDetailProps } from "./types";

export function ProductDetail({ product }: ProductDetailProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();
  const { addItem, isPending } = useCart();

  // 解析图片 URL 列表
  const images: string[] = (() => {
    try {
      return JSON.parse(product.images);
    } catch {
      return [];
    }
  })();

  // 加入购物车（需要 product.id，通过 prop 传入）
  const handleAddToCart = async () => {
    if (!session?.user) {
      router.push("/auth/login");
      return;
    }
    // product.id 需要从父组件传入
    const success = await addItem((product as { id: string }).id, 1);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  const hasMultipleImages = images.length > 1;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* 左侧：商品图片 */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-50">
          {images.length > 0 ? (
            <img
              src={images[currentImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-300 text-lg">
              暂无图片
            </div>
          )}

          {/* 图片切换按钮 */}
          {hasMultipleImages && (
            <>
              <button
                onClick={() => setCurrentImage((p) => (p > 0 ? p - 1 : images.length - 1))}
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white transition"
              >
                <ChevronLeftIcon size={18} />
              </button>
              <button
                onClick={() => setCurrentImage((p) => (p < images.length - 1 ? p + 1 : 0))}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white transition"
              >
                <ChevronRightIcon size={18} />
              </button>
            </>
          )}
        </div>

        {/* 缩略图导航 */}
        {hasMultipleImages && (
          <div className="mt-3 flex gap-2">
            {images.map((url, i) => (
              <button
                key={i}
                onClick={() => setCurrentImage(i)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 transition ${
                  i === currentImage ? "border-blue-500" : "border-transparent"
                }`}
              >
                <img src={url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 右侧：商品信息 */}
      <div>
        {/* 分类面包屑 */}
        {product.category && (
          <Link
            href={`/products?category=${product.category.slug}`}
            className="text-sm text-blue-600 hover:text-blue-700 transition"
          >
            {product.category.name}
          </Link>
        )}

        <h1 className="mt-2 text-2xl font-bold text-gray-900">{product.name}</h1>

        {/* 价格 */}
        <div className="mt-4">
          <span className="text-3xl font-bold text-red-600">{formatPrice(product.price)}</span>
        </div>

        {/* 库存信息 */}
        <p className="mt-3 text-sm text-gray-500">
          {product.stock > 0 ? `库存 ${product.stock} 件` : "暂时缺货"}
        </p>

        {/* 商品描述 */}
        <div className="mt-6 border-t pt-6">
          <h3 className="text-sm font-medium text-gray-900">商品描述</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 whitespace-pre-line">
            {product.description}
          </p>
        </div>

        {/* 加入购物车 */}
        <div className="mt-8">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || isPending}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-white transition ${
              added
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700"
            } disabled:bg-gray-300 disabled:cursor-not-allowed`}
          >
            {added ? (
              <>
                <CheckIcon size={18} />
                已加入购物车
              </>
            ) : (
              <>
                <ShoppingCartIcon size={18} />
                {isPending ? "加入中…" : session?.user ? "加入购物车" : "登录后购买"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
