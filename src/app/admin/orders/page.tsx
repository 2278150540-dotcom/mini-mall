/**
 * 后台订单管理 — 订单列表 + 状态筛选
 * Server Component with searchParams
 */
import { getAdminOrders } from "@/actions/admin";
import { OrderTable } from "@/components/OrderTable";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const { orders } = await getAdminOrders({ status });

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">订单管理</h1>
      <OrderTable orders={orders} filterStatus={status} />
    </div>
  );
}
