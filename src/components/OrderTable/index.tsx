"use client";

/**
 * 订单管理表格 — 列表 + 状态筛选 + 状态更新
 * Client Component：需要状态更新交互
 */
import { useState } from "react";
import Link from "next/link";
import { updateOrderStatus } from "@/actions/admin";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { ORDER_STATUS, ORDER_STATUS_LABELS } from "@/lib/constants";
import { EyeIcon, CheckIcon, TruckIcon, XIcon, BanIcon } from "lucide-react";
import toast from "react-hot-toast";
import type { OrderTableProps } from "./types";

// 状态对应的操作按钮定义
const STATUS_ACTIONS: Record<string, Array<{ status: string; label: string; icon: React.ComponentType<{ size?: number }>; color: string }>> = {
  PENDING: [
    { status: ORDER_STATUS.CONFIRMED, label: "确认", icon: CheckIcon, color: "text-green-600 hover:bg-green-50" },
    { status: ORDER_STATUS.CANCELLED, label: "取消", icon: XIcon, color: "text-red-600 hover:bg-red-50" },
  ],
  CONFIRMED: [
    { status: ORDER_STATUS.SHIPPED, label: "发货", icon: TruckIcon, color: "text-blue-600 hover:bg-blue-50" },
    { status: ORDER_STATUS.CANCELLED, label: "取消", icon: XIcon, color: "text-red-600 hover:bg-red-50" },
  ],
  SHIPPED: [
    { status: ORDER_STATUS.DELIVERED, label: "签收", icon: CheckIcon, color: "text-green-600 hover:bg-green-50" },
  ],
  DELIVERED: [],
  CANCELLED: [],
};

// 状态颜色
const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};

export function OrderTable({ orders, filterStatus }: OrderTableProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusUpdate = async (id: string, status: string) => {
    setUpdatingId(id);
    const result = await updateOrderStatus(id, status);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(`订单状态已更新为「${ORDER_STATUS_LABELS[status]}」`);
    }
    setUpdatingId(null);
  };

  return (
    <div>
      {/* 状态筛选标签 */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Link
          href="/admin/orders"
          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
            !filterStatus || filterStatus === "ALL"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          全部
        </Link>
        {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
          <Link
            key={key}
            href={`/admin/orders?status=${key}`}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              filterStatus === key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                订单号
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                用户
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                金额
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                状态
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                时间
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const user = order.user as { name: string; email: string };
              const shortId = `#${order.id.slice(-8).toUpperCase()}`;
              const actions = STATUS_ACTIONS[order.status] ?? [];

              return (
                <tr
                  key={order.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono text-xs text-blue-600 hover:underline"
                    >
                      {shortId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-400">{user.email}</div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="font-medium text-red-600">
                      {formatPrice(order.total)}
                    </div>
                    {order.discount > 0 && (
                      <div className="text-xs text-green-600">
                        -{formatPrice(order.discount)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 transition"
                      >
                        <EyeIcon size={12} />
                        详情
                      </Link>
                      {actions.map((action) => {
                        const ActionIcon = action.icon;
                        return (
                          <button
                            key={action.status}
                            onClick={() => handleStatusUpdate(order.id, action.status)}
                            disabled={updatingId === order.id}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition disabled:opacity-50 ${action.color}`}
                          >
                            <ActionIcon size={12} />
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              );
            })}

            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400">
                  暂无订单
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
