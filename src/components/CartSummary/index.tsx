/**
 * 购物车汇总组件
 * 显示商品总数、合计金额、结算按钮
 */
import Link from "next/link";
import { formatPrice, calculateOrderAmount } from "@/lib/utils";
import type { CartSummaryProps } from "./types";

export function CartSummary({ items }: CartSummaryProps) {
  const { subtotal, total } = calculateOrderAmount(
    items.map((i) => ({
      price: i.product.price,
      quantity: i.quantity,
    })),
  );

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6">
      <h3 className="text-sm font-medium text-gray-900">订单汇总</h3>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>商品数量</span>
          <span>{itemCount} 件</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>商品金额</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {subtotal !== total && (
          <div className="flex justify-between text-green-600">
            <span>会员折扣</span>
            <span>-{formatPrice(subtotal - total)}</span>
          </div>
        )}
        <div className="border-t pt-2 flex justify-between text-base font-bold text-gray-900">
          <span>应付金额</span>
          <span className="text-red-600">{formatPrice(total)}</span>
        </div>
      </div>

      <Link
        href="/checkout"
        className="mt-6 flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
      >
        去结算
      </Link>
    </div>
  );
}
