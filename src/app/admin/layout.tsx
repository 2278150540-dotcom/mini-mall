/**
 * 后台管理布局 — 侧边栏 + 内容区
 * Server Component：校验管理员权限 + 布局骨架
 */
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user as Record<string, unknown> | undefined;

  // 未登录或非管理员重定向
  if (!user || user.role !== "ADMIN") {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <AdminSidebar />
      <main className="flex-1 overflow-x-hidden bg-gray-50/50 p-6">
        {children}
      </main>
    </div>
  );
}
