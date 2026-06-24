// Next.js Middleware — 管理员路由保护
// Auth.js v5 的 authorized 回调在此触发
import { auth } from "@/lib/auth";

export default auth;

// 仅匹配需要保护的路由
export const config = {
  matcher: ["/admin/:path*", "/cart/:path*", "/checkout/:path*", "/orders/:path*", "/login/:path*", "/register/:path*"],
};
