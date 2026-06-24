"use client";

/**
 * 购物车页面
 * 展示购物车商品列表、数量修改、删除、汇总结算
 */
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getCart } from "@/actions/cart";
import { useCart } from "@/hooks/useCart";
import { CartItem } from "@/components/CartItem";
import { CartSummary } from "@/components/CartSummary";
import { EmptyState } from "@/components/EmptyState";

interface CartItemType {
  id: string;
  quantity: number;
  product: {
    slug: string;
    name: string;
    price: number;
    stock: number;
    images: string;
    isActive: boolean;
  };
}

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<CartItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const { changeQuantity, removeItem, isPending } = useCart();

  // 未登录重定向
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  // 加载购物车数据
  useEffect(() => {
    if (status === "authenticated") {
      getCart().then((data) => {
        setItems(data as CartItemType[]);
        setLoading(false);
      });
    }
  }, [status]);

  // 数量变更
  const handleChangeQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      if (quantity <= 0) {
        await removeItem(cartItemId);
        setItems((prev) => prev.filter((i) => i.id !== cartItemId));
      } else {
        await changeQuantity(cartItemId, quantity);
        setItems((prev) =>
          prev.map((i) =>
            i.id === cartItemId ? { ...i, quantity } : i,
          ),
        );
      }
    },
    [changeQuantity, removeItem],
  );

  // 移除商品
  const handleRemove = useCallback(
    async (cartItemId: string) => {
      await removeItem(cartItemId);
      setItems((prev) => prev.filter((i) => i.id !== cartItemId));
    },
    [removeItem],
  );

  if (status === "loading" || loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">购物车</h1>
        <EmptyState message="购物车是空的，去逛逛吧" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        购物车（{items.length}）
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 商品列表 */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onChangeQuantity={handleChangeQuantity}
              onRemove={handleRemove}
              disabled={isPending}
            />
          ))}
        </div>

        {/* 汇总 */}
        <div className="lg:col-span-1">
          <CartSummary items={items} />
        </div>
      </div>
    </div>
  );
}
