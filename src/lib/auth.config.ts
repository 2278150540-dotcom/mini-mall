// Auth.js v5 配置
// 此文件仅包含 Edge 兼容的配置，供 middleware 和 auth.ts 使用

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // 将用户角色和会员等级注入 JWT token
    jwt({ token, user }: { token: Record<string, unknown>; user: Record<string, unknown> }) {
      if (user) {
        token.role = user.role;
        token.membershipLevel = user.membershipLevel;
      }
      return token;
    },
    // 将 token 数据同步到 session
    session({ session, token }: { session: Record<string, unknown>; token: Record<string, unknown> }) {
      if (session.user) {
        (session.user as Record<string, unknown>).id = token.sub;
        (session.user as Record<string, unknown>).role = token.role;
        (session.user as Record<string, unknown>).membershipLevel = token.membershipLevel;
      }
      return session;
    },
    // 路由访问控制
    authorized({ auth, request }: { auth: Record<string, unknown> | null; request: { nextUrl: URL } }) {
      const isLoggedIn = !!auth?.user;
      const user = (auth?.user ?? {}) as Record<string, unknown>;
      const isAdmin = user.role === "ADMIN";
      const { pathname } = request.nextUrl;

      // 认证页面：已登录 → 首页
      const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");
      if (isAuthPage && isLoggedIn) {
        return Response.redirect(new URL("/", request.nextUrl));
      }

      // 需要登录的页面：购物车、结账、订单
      const isProtectedPage =
        pathname.startsWith("/cart") ||
        pathname.startsWith("/checkout") ||
        pathname.startsWith("/orders");

      if (isProtectedPage && !isLoggedIn) {
        return Response.redirect(new URL("/login", request.nextUrl));
      }

      // 管理员页面
      if (pathname.startsWith("/admin")) {
        if (!isLoggedIn) return Response.redirect(new URL("/login", request.nextUrl));
        if (!isAdmin) return Response.redirect(new URL("/", request.nextUrl));
      }

      return true;
    },
  },
  providers: [], // 在 auth.ts 中配置实际 provider，middleware 不需要
};
