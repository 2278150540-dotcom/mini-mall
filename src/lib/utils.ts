// 通用工具函数

/**
 * 将中文或英文名称转为 URL 友好的 slug
 * 示例："iPhone 15 Pro" → "iphone-15-pro"
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")                   // 空格替换为连字符
    .replace(/[^\w\-一-鿿]+/g, "")  // 移除非单词/中文字符
    .replace(/\-\-+/g, "-")                 // 合并多个连字符
    .replace(/^-+/, "")                      // 移除开头连字符
    .replace(/-+$/, "");                     // 移除末尾连字符
}

/**
 * 格式化价格为人民币显示
 * 示例：1299.5 → "¥1,299.50"
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
  }).format(price);
}

/**
 * 格式化日期为中文格式
 * 示例：new Date("2026-06-24") → "2026年6月24日"
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * 格式化日期时间为中文格式
 * 示例：→ "2026年6月24日 14:30"
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * 计算订单金额
 * 返回 { subtotal, discountRate, discount, total }
 */
export function calculateOrderAmount(
  items: Array<{ price: number; quantity: number }>,
  discountRate: number = 0,
): { subtotal: number; discountRate: number; discount: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.round(subtotal * discountRate * 100) / 100; // 保留两位小数
  const total = Math.round((subtotal - discount) * 100) / 100;
  return { subtotal, discountRate, discount, total };
}

/**
 * 截断文本，超出长度加省略号
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "…";
}
