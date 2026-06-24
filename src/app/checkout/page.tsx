"use client";

/**
 * 结账页面
 * 展示购物车汇总 + 收货地址表单 + 模拟支付
 */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getCart } from "@/actions/cart";
import { createOrder } from "@/actions/orders";
import { CartSummary } from "@/components/CartSummary";
import { EmptyState } from "@/components/EmptyState";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<Array<{
    quantity: number;
    product: { price: number };
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 未登录重定向
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  // 加载购物车
  useEffect(() => {
    if (status === "authenticated") {
      getCart().then((data) => {
        setItems(data as Array<{ quantity: number; product: { price: number } }>);
        setLoading(false);
      });
    }
  }, [status]);

  // 提交订单
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const result = await createOrder(formData);

    if (result?.error) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }

    if (result?.upgraded) {
      toast.success(
        `🎉 恭喜！消费升级至 ${result.newLevel}！（原 ${result.oldLevel}）`,
        { duration: 5000 },
      );
    }

    toast.success("下单成功！");
    router.push(`/orders/${result?.orderId}`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse h-96 rounded-xl bg-gray-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">结算</h1>
        <EmptyState message="购物车为空，无法结算" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">结算</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 收货地址表单 */}
        <div className="lg:col-span-2">
          <form id="checkout-form" onSubmit={handleSubmit}>
            <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-4">
              <h3 className="text-sm font-medium text-gray-900">收货信息</h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">收货人</label>
                  <input
                    name="name"
                    required
                    placeholder="姓名"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">手机号</label>
                  <input
                    name="phone"
                    required
                    placeholder="11 位手机号"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">城市</label>
                  <input
                    name="city"
                    required
                    placeholder="如：北京"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">邮编（选填）</label>
                  <input
                    name="zipCode"
                    placeholder="如：100000"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">详细地址</label>
                <input
                  name="address"
                  required
                  placeholder="街道、门牌号"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                />
              </div>
            </div>
          </form>
        </div>

        {/* 汇总 + 支付 */}
        <div className="lg:col-span-1 space-y-4">
          <CartSummary items={items} />
          <button
            type="submit"
            form="checkout-form"
            disabled={submitting}
            className="w-full rounded-xl bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {submitting ? "处理中…" : "提交订单（模拟支付）"}
          </button>
        </div>
      </div>
    </div>
  );
}
