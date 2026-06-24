// Mini Mall 常量定义
// 所有业务常量集中管理，避免魔法字符串

// === 分页 ===
export const PAGE_SIZE = 12;

// === 用户角色 ===
export const ROLES = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN",
} as const;

// === 会员等级（心悦） ===
export const MEMBERSHIP_CONFIG = {
  NONE:     { minSpent: 0,       discountRate: 0,    label: "普通用户", rateText: "无折扣" },
  XINYUE_1: { minSpent: 8000,    discountRate: 0.02, label: "心悦1级",  rateText: "9.8折" },
  XINYUE_2: { minSpent: 80000,   discountRate: 0.05, label: "心悦2级",  rateText: "9.5折" },
  XINYUE_3: { minSpent: 800000,  discountRate: 0.10, label: "心悦3级",  rateText: "9折" },
} as const;

export type MembershipLevel = keyof typeof MEMBERSHIP_CONFIG;

// 根据累计消费金额计算会员等级
export function getMembershipLevel(totalSpent: number): MembershipLevel {
  if (totalSpent >= MEMBERSHIP_CONFIG.XINYUE_3.minSpent) return "XINYUE_3";
  if (totalSpent >= MEMBERSHIP_CONFIG.XINYUE_2.minSpent) return "XINYUE_2";
  if (totalSpent >= MEMBERSHIP_CONFIG.XINYUE_1.minSpent) return "XINYUE_1";
  return "NONE";
}

// 根据等级获取折扣率
export function getDiscountRate(level: MembershipLevel): number {
  return MEMBERSHIP_CONFIG[level].discountRate;
}

// === 订单状态 ===
export const ORDER_STATUS = {
  PENDING:   "PENDING",    // 待处理
  CONFIRMED: "CONFIRMED",  // 已确认
  SHIPPED:   "SHIPPED",    // 已发货
  DELIVERED: "DELIVERED",  // 已签收
  CANCELLED: "CANCELLED",  // 已取消
} as const;

export type OrderStatus = keyof typeof ORDER_STATUS;

// 订单状态中文标签
export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING:   "待处理",
  CONFIRMED: "已确认",
  SHIPPED:   "已发货",
  DELIVERED: "已签收",
  CANCELLED: "已取消",
};

// 订单状态颜色（统一用于 OrderCard / OrderTable / OrderDetail）
export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING:   "bg-yellow-100 text-yellow-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  SHIPPED:   "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};
