/** Dashboard 组件 Props */
export interface DashboardProps {
  stats: {
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    totalRevenue: number;
    totalUsers: number;
    recentOrders: Array<{
      id: string;
      status: string;
      total: number;
      createdAt: string | Date;
      user: { name: string; email: string };
    }>;
    lowStockProducts: Array<{
      id: string;
      name: string;
      slug: string;
      stock: number;
    }>;
  };
}
