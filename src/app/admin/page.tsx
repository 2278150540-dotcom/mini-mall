/**
 * 后台仪表盘 — 数据汇总
 * Server Component
 */
import { getDashboardStats } from "@/actions/admin";
import { Dashboard } from "@/components/Dashboard";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">仪表盘</h1>
      <Dashboard stats={stats} />
    </div>
  );
}
