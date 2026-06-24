// 订单详情页 — Server Component
import { getOrderById } from "@/actions/orders";
import { OrderDetail } from "@/components/OrderDetail";
import { notFound } from "next/navigation";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">订单详情</h1>
      <OrderDetail order={order} />
    </div>
  );
}
