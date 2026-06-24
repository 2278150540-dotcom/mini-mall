// 订单历史列表 — Server Component
import { getOrders } from "@/actions/orders";
import { OrderCard } from "@/components/OrderCard";
import { EmptyState } from "@/components/EmptyState";

export default async function OrdersPage() {
  const orders = await getOrders();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">我的订单</h1>

      {orders.length === 0 ? (
        <EmptyState message="暂无订单" />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
