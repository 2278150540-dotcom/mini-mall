/**
 * 后台仪表盘 — 数据汇总卡片
 * Server Component：纯数据展示
 */
import {
  PackageIcon,
  ShoppingBagIcon,
  UsersIcon,
  DollarSignIcon,
  AlertTriangleIcon,
} from "lucide-react";
import { formatPrice, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import type { DashboardProps } from "./types";

export function Dashboard({ stats }: DashboardProps) {
  const cards = [
    {
      label: "商品总数",
      value: stats.totalProducts,
      sub: `${stats.activeProducts} 个在售`,
      icon: PackageIcon,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "订单总数",
      value: stats.totalOrders,
      sub: `营收 ${formatPrice(stats.totalRevenue)}`,
      icon: ShoppingBagIcon,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "用户总数",
      value: stats.totalUsers,
      icon: UsersIcon,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "总营收",
      value: formatPrice(stats.totalRevenue),
      icon: DollarSignIcon,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-100 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">{card.label}</div>
                  <div className="text-xl font-bold text-gray-900">
                    {card.value}
                  </div>
                  {card.sub && (
                    <div className="text-xs text-gray-400 mt-0.5">{card.sub}</div>
                  )}
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}>
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 最近订单 */}
        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900">最近订单</h3>
            <Link
              href="/admin/orders"
              className="text-xs text-blue-600 hover:text-blue-700"
            >
              查看全部 →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-gray-400">暂无订单</p>
          ) : (
            <div className="space-y-3">
              {stats.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2.5 hover:bg-gray-50 transition"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {(order.user as { name: string }).name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {formatDateTime(order.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-red-600">
                      {formatPrice(order.total)}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                      {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* 低库存预警 */}
        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900">低库存预警</h3>
            <Link
              href="/admin/products"
              className="text-xs text-blue-600 hover:text-blue-700"
            >
              管理商品 →
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-gray-400">所有商品库存充足 ✓</p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/admin/products`}
                  className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2.5 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangleIcon size={16} className="text-amber-500 shrink-0" />
                    <span className="text-sm text-gray-900">{product.name}</span>
                  </div>
                  <span className="text-sm font-medium text-amber-600">
                    库存 {product.stock}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
