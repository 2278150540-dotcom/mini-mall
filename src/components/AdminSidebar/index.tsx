"use client";

/**
 * 后台管理侧边栏 — 导航菜单
 * Client Component：需要客户端路径匹配高亮
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingBagIcon,
  TagsIcon,
  ChevronLeftIcon,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "仪表盘", icon: LayoutDashboardIcon, exact: true },
  { href: "/admin/products", label: "商品管理", icon: PackageIcon },
  { href: "/admin/orders", label: "订单管理", icon: ShoppingBagIcon },
  { href: "/admin/categories", label: "分类管理", icon: TagsIcon },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-56 flex-col border-r border-gray-100 bg-white">
      {/* 标题 */}
      <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
        <span className="text-sm font-semibold text-gray-900">后台管理</span>
      </div>

      {/* 导航 */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                isActive
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* 返回前台 */}
      <div className="border-t border-gray-50 px-3 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition"
        >
          <ChevronLeftIcon size={16} />
          返回前台
        </Link>
      </div>
    </aside>
  );
}
