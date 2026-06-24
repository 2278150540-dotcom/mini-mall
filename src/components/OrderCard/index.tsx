/**
 * 订单卡片组件
 * 用于订单列表，显示订单摘要信息
 */
import Link from "next/link";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import type { OrderCardProps } from "./types";

export function OrderCard({ order }: OrderCardProps) {
  const statusLabel = ORDER_STATUS_LABELS[order.status] ?? order.status;

  const statusColor: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    SHIPPED: "bg-purple-100 text-purple-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-500",
  };

  return (
    <Link
      href={`/orders/${order.id}`}
      className="block rounded-xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">
            {formatDateTime(order.createdAt)}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            {order.items.map((i) => i.product.name).join("、")}
            等 {order.items.reduce((s, i) => s + i.quantity, 0)} 件商品
          </p>
        </div>
        <div className="text-right">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[order.status] ?? "bg-gray-100 text-gray-500"}`}
          >
            {statusLabel}
          </span>
          <p className="mt-2 text-lg font-bold text-red-600">
            {formatPrice(order.total)}
          </p>
        </div>
      </div>
    </Link>
  );
}
