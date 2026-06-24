/**
 * 后台订单管理 — 订单列表 + 状态筛选 + 分页
 * Server Component with searchParams
 */
import { getAdminOrders } from "@/actions/admin";
import { OrderTable } from "@/components/OrderTable";
import { Pagination } from "@/components/Pagination";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const { orders, totalPages, currentPage } = await getAdminOrders({
    status: params.status,
    page,
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-gray-900">订单管理</h1>
      <OrderTable orders={orders} filterStatus={params.status} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/admin/orders"
        searchParams={params.status ? { status: params.status } : undefined}
      />
    </div>
  );
}
