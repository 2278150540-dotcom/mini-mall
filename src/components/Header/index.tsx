/**
 * 页面顶部导航栏
 * Server Component — 通过 auth() 获取 session
 */
import Link from "next/link";
import { auth } from "@/lib/auth";
import { UserMenu } from "./UserMenu";
import { ShoppingCartIcon } from "lucide-react";
import type { HeaderProps } from "./types";

export async function Header(_props: HeaderProps) {
  const session = await auth();
  const user = session?.user;
  const cartCount = 0; // TODO: Phase 4 从数据库获取购物车数量

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* 左侧：Logo */}
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold text-blue-600">
            🛒 Mini Mall
          </Link>

          {/* 导航链接 */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/products"
              className="text-sm text-gray-600 hover:text-gray-900 transition"
            >
              全部商品
            </Link>
          </nav>
        </div>

        {/* 右侧：搜索 + 购物车 + 用户 */}
        <div className="flex items-center gap-4">
          {/* 购物车图标 */}
          <Link
            href="/cart"
            className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
          >
            <ShoppingCartIcon size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* 用户菜单 */}
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
