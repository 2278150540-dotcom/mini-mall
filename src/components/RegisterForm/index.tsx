"use client";

/**
 * 注册表单组件
 * 使用 Server Action 提交，服务端校验 + 错误提示
 */
import { useActionState, useEffect, useState } from "react";
import { register } from "@/actions/auth";
import Link from "next/link";
import type { RegisterFormProps } from "./types";

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [state, dispatch, isPending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      const result = await register(formData);
      if (result.success) {
        onSuccess?.();
        return null;
      }
      return result as { error: string };
    },
    null,
  );

  return (
    <form action={dispatch} className="space-y-5">
      {/* 用户名 */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          用户名
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
          placeholder="请输入用户名"
        />
      </div>

      {/* 邮箱 */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          邮箱
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
          placeholder="请输入邮箱"
        />
      </div>

      {/* 密码 */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          密码
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
          placeholder="至少 6 位密码"
        />
      </div>

      {/* 确认密码 */}
      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
          确认密码
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
          placeholder="请再次输入密码"
        />
      </div>

      {/* 错误提示 */}
      {state?.error && (
        <div className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {state.error}
        </div>
      )}

      {/* 提交按钮（hydration 完成前禁用） */}
      <button
        type="submit"
        disabled={!mounted || isPending}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {!mounted ? "加载中…" : isPending ? "注册中…" : "注册"}
      </button>

      {/* 登录链接 */}
      <p className="text-center text-sm text-gray-500">
        已有账号？
        <Link href="/login" className="ml-1 text-blue-600 hover:text-blue-700">
          立即登录
        </Link>
      </p>
    </form>
  );
}
