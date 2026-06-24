// 登录页面
import { LoginForm } from "@/components/LoginForm";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function LoginPage() {
  // 已登录用户重定向到首页
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        {/* 标题 */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">登录</h1>
          <p className="mt-2 text-sm text-gray-500">欢迎回到 Mini Mall</p>
        </div>

        {/* 表单卡片 */}
        <div className="rounded-xl bg-white px-8 py-8 shadow-sm border border-gray-100">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
