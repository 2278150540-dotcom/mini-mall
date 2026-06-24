/**
 * 支付确认页 — 展示订单汇总 + 确认支付按钮
 * Server Component：校验订单归属 + PENDING 状态
 */
import { getOrderById } from "@/actions/orders";
import { notFound } from "next/navigation";
import { PayButton } from "./PayButton";

export default async function PayOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  // 非 PENDING 状态不允许支付
  if (order.status !== "PENDING") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">确认支付</h1>

      <PayButton
        orderId={order.id}
        subtotal={order.subtotal}
        discount={order.discount}
        total={order.total}
        shippingAddress={order.shippingAddress}
        itemCount={order.items.reduce((s, i) => s + i.quantity, 0)}
        items={order.items.map((item) => ({
          name: (item.product as { name: string }).name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))}
      />
    </div>
  );
}
