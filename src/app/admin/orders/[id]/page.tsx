/**
 * 后台订单详情 — 订单信息 + 商品列表 + 状态操作
 * Server Component
 */
import { getAdminOrderDetail, updateOrderStatus } from "@/actions/admin";
import { OrderDetail } from "@/components/OrderDetail";
import { notFound } from "next/navigation";
import { ORDER_STATUS, ORDER_STATUS_LABELS } from "@/lib/constants";
import { AdminOrderActions } from "./AdminOrderActions";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getAdminOrderDetail(id);

  if (!order) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">订单详情</h1>
      <AdminOrderActions
        orderId={order.id}
        currentStatus={order.status}
        userInfo={{
          name: (order.user as { name: string }).name,
          email: (order.user as { email: string }).email,
          membershipLevel: (order.user as { membershipLevel: string }).membershipLevel,
        }}
      />
      <OrderDetail order={order} />
    </div>
  );
}
