/**
 * 订单详情组件
 * 完整展示订单信息：状态、商品列表、金额明细、收货地址
 */
import Link from "next/link";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import type { OrderDetailProps } from "./types";

export function OrderDetail({ order }: OrderDetailProps) {
  const statusLabel = ORDER_STATUS_LABELS[order.status] ?? order.status;

  // 解析收货地址
  const address = (() => {
    try {
      return JSON.parse(order.shippingAddress) as {
        name: string;
        phone: string;
        address: string;
        city: string;
        zipCode?: string;
      };
    } catch {
      return null;
    }
  })();

  return (
    <div className="space-y-6">
      {/* 订单状态 */}
      <div className="rounded-xl border border-gray-100 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">订单编号</p>
            <p className="mt-1 text-sm font-mono text-gray-700">{order.id}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
              {statusLabel}
            </span>
            {/* PENDING 状态显示支付按钮 */}
            {order.status === "PENDING" && (
              <Link
                href={`/orders/${order.id}/pay`}
                className="rounded-lg bg-green-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-green-700 transition"
              >
                去支付
              </Link>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs text-gray-400">
          下单时间：{formatDateTime(order.createdAt)}
        </p>
      </div>

      {/* 商品列表 */}
      <div className="rounded-xl border border-gray-100 bg-white p-5">
        <h3 className="text-sm font-medium text-gray-900 mb-4">商品清单</h3>
        <div className="space-y-3">
          {order.items.map((item, i) => {
            const images: string[] = (() => {
              try { return JSON.parse(item.product.images); } catch { return []; }
            })();
            return (
              <div key={i} className="flex items-center gap-4">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50"
                >
                  {images[0] ? (
                    <img src={images[0]} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-300 text-xs">图</div>
                  )}
                </Link>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="text-sm font-medium text-gray-900 hover:text-blue-600"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-gray-500">
                    {formatPrice(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium text-gray-900">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 金额明细 */}
      <div className="rounded-xl border border-gray-100 bg-white p-5">
        <h3 className="text-sm font-medium text-gray-900 mb-3">金额明细</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>商品金额</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>会员折扣</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="border-t pt-2 flex justify-between text-base font-bold">
            <span>实付金额</span>
            <span className="text-red-600">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {/* 收货地址 */}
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
    </div>
  );
}
