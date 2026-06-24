"use client";

/**
 * 后台订单操作按钮 — 状态变更 + 用户信息
 * Client Component：需要状态更新交互
 */
import { useState } from "react";
import { updateOrderStatus } from "@/actions/admin";
import { ORDER_STATUS, ORDER_STATUS_LABELS, MEMBERSHIP_CONFIG } from "@/lib/constants";
import { CheckIcon, TruckIcon, XIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

// 各状态下可执行的操作
const STATUS_ACTIONS: Record<string, Array<{ status: string; label: string; icon: React.ComponentType<{ size?: number }>; className: string }>> = {
  PENDING: [
    { status: ORDER_STATUS.CONFIRMED, label: "确认订单", icon: CheckIcon, className: "bg-green-600 hover:bg-green-700 text-white" },
    { status: ORDER_STATUS.CANCELLED, label: "取消订单", icon: XIcon, className: "bg-red-600 hover:bg-red-700 text-white" },
  ],
  CONFIRMED: [
    { status: ORDER_STATUS.SHIPPED, label: "标记发货", icon: TruckIcon, className: "bg-blue-600 hover:bg-blue-700 text-white" },
    { status: ORDER_STATUS.CANCELLED, label: "取消订单", icon: XIcon, className: "bg-red-600 hover:bg-red-700 text-white" },
  ],
  SHIPPED: [
    { status: ORDER_STATUS.DELIVERED, label: "标记签收", icon: CheckIcon, className: "bg-green-600 hover:bg-green-700 text-white" },
  ],
  DELIVERED: [],
  CANCELLED: [],
};

interface AdminOrderActionsProps {
  orderId: string;
  currentStatus: string;
  userInfo: {
    name: string;
    email: string;
    membershipLevel: string;
  };
}

export function AdminOrderActions({ orderId, currentStatus, userInfo }: AdminOrderActionsProps) {
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  const handleStatusUpdate = async (status: string) => {
    setUpdating(true);
    const result = await updateOrderStatus(orderId, status);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(`订单状态已更新为「${ORDER_STATUS_LABELS[status]}」`);
      router.refresh();
    }
    setUpdating(false);
  };

  const actions = STATUS_ACTIONS[currentStatus] ?? [];
  const membershipLabel =
    MEMBERSHIP_CONFIG[userInfo.membershipLevel as keyof typeof MEMBERSHIP_CONFIG]?.label ??
    "普通用户";

  return (
    <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5">
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* 用户信息 */}
        <div>
          <div className="text-sm font-medium text-gray-900">{userInfo.name}</div>
          <div className="text-xs text-gray-400">{userInfo.email}</div>
          <span className="mt-1 inline-block rounded-full bg-purple-100 px-2 py-0 text-[10px] font-medium text-purple-700">
            {membershipLabel}
          </span>
        </div>

        {/* 操作按钮 */}
        {actions.length > 0 && (
          <div className="flex items-center gap-2">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.status}
                  onClick={() => handleStatusUpdate(action.status)}
                  disabled={updating}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${action.className}`}
                >
                  <Icon size={14} />
                  {action.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
