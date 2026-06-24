"use client";

/**
 * 用户菜单 — 根据登录状态显示不同内容
 * Client Component：需要交互（登出按钮）
 */
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { UserIcon, LogOutIcon, SettingsIcon } from "lucide-react";

interface UserMenuProps {
  user: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    membershipLevel?: string;
  } | null;
}

// 会员等级中文标签
const LEVEL_LABELS: Record<string, string> = {
  NONE: "普通用户",
  XINYUE_1: "心悦1级",
  XINYUE_2: "心悦2级",
  XINYUE_3: "心悦3级",
};

// 会员等级颜色
const LEVEL_COLORS: Record<string, string> = {
  NONE: "bg-gray-100 text-gray-600",
  XINYUE_1: "bg-blue-100 text-blue-700",
  XINYUE_2: "bg-purple-100 text-purple-700",
  XINYUE_3: "bg-amber-100 text-amber-700",
};

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 未登录
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/auth/login"
          className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition"
        >
          登录
        </Link>
        <Link
          href="/auth/register"
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 transition"
        >
          注册
        </Link>
      </div>
    );
  }

  // 已登录
  const level = user.membershipLevel ?? "NONE";
  const levelLabel = LEVEL_LABELS[level] ?? level;
  const levelColor = LEVEL_COLORS[level] ?? LEVEL_COLORS.NONE;

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-100 transition"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
          <UserIcon size={16} />
        </div>
        <div className="hidden md:block text-left">
          <div className="text-sm font-medium text-gray-900 leading-tight">
            {user.name}
          </div>
          <span className={`inline-block rounded-full px-1.5 py-0 text-[10px] font-medium ${levelColor}`}>
            {levelLabel}
          </span>
        </div>
      </button>

      {/* 下拉菜单 */}
      {open && (
        <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-gray-100 bg-white shadow-lg py-1 z-50">
          {/* 用户信息 */}
          <div className="px-3 py-2 border-b border-gray-50">
            <div className="text-sm font-medium text-gray-900">{user.name}</div>
            <div className="text-xs text-gray-500">{user.email}</div>
            <span className={`mt-1 inline-block rounded-full px-1.5 py-0 text-[10px] font-medium ${levelColor}`}>
              {levelLabel}
            </span>
          </div>

          {/* 普通用户菜单项 */}
          <Link
            href="/orders"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
            onClick={() => setOpen(false)}
          >
            <SettingsIcon size={14} />
            我的订单
          </Link>

          {/* 管理员菜单项 */}
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
              onClick={() => setOpen(false)}
            >
              <SettingsIcon size={14} />
              后台管理
            </Link>
          )}

          {/* 登出 */}
          <button
            onClick={async () => {
              await logout();
              setOpen(false);
              window.location.reload();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition"
          >
            <LogOutIcon size={14} />
            退出登录
          </button>
        </div>
      )}
    </div>
  );
}
