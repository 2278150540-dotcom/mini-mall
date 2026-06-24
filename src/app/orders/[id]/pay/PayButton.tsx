"use client";

/**
 * 支付确认按钮 — 展示订单汇总 + 确认支付交互
 * Client Component：需要支付按钮交互
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmOrder } from "@/actions/orders";
import { formatPrice } from "@/lib/utils";
import type { ShippingAddress } from "@/lib/validations/order";
import toast from "react-hot-toast";

interface PayButtonProps {
  orderId: string;
  subtotal: number;
  discount: number;
  total: number;
  shippingAddress: string;
  itemCount: number;
  items: Array<{ name: string; quantity: number; unitPrice: number }>;
}

export function PayButton({
  orderId,
  subtotal,
  discount,
  total,
  shippingAddress,
  itemCount,
  items,
}: PayButtonProps) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);

  // 解析收货地址
  const address = (() => {
    try {
      return JSON.parse(shippingAddress) as ShippingAddress;
    } catch {
      return null;
    }
  })();

  const handlePay = async () => {
    setPaying(true);
    const result = await confirmOrder(orderId);

    if (result?.error) {
      toast.error(result.error);
      setPaying(false);
      return;
    }

    if (result?.upgraded) {
      toast.success(
        `🎉 恭喜！消费升级至 ${result.newLevel}！（原 ${result.oldLevel}）`,
        { duration: 5000 },
      );
    }

    toast.success("支付成功！");
    router.push(`/orders/${orderId}`);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* 商品清单 */}
      <div className="rounded-xl border border-gray-100 bg-white p-5">
        <h3 className="text-sm font-medium text-gray-900 mb-3">商品清单</h3>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-gray-600">
                {item.name} × {item.quantity}
              </span>
              <span className="text-gray-900">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 收货信息 */}
      {address && (
        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <h3 className="text-sm font-medium text-gray-900 mb-2">收货信息</h3>
          <p className="text-sm text-gray-600">
            {address.name} {address.phone}
          </p>
          <p className="text-sm text-gray-600">
            {address.city} {address.address}
            {address.zipCode ? `（${address.zipCode}）` : ""}
          </p>
        </div>
      )}

      {/* 金额汇总 */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 space-y-2">
        <h3 className="text-sm font-medium text-gray-900 mb-2">支付金额</h3>
        <div className="flex justify-between text-sm text-gray-600">
          <span>商品金额</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>会员折扣</span>
            <span>-{formatPrice(discount)}</span>
          </div>
        )}
        <div className="border-t pt-2 flex justify-between text-base font-bold">
          <span>应付款</span>
          <span className="text-red-600">{formatPrice(total)}</span>
        </div>
      </div>

      {/* 支付按钮 */}
      <button
        onClick={handlePay}
        disabled={paying}
        className="w-full rounded-xl bg-green-600 px-6 py-3.5 text-base font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {paying ? "处理中…" : `确认支付 ${formatPrice(total)}`}
      </button>
    </div>
  );
}
