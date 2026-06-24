// Auth.js v5 配置
// 此文件仅包含 Edge 兼容的配置，供 middleware 和 auth.ts 使用

export const authConfig = {
  pages: {
    signIn: "/auth/login",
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
      const isAuthPage = request.nextUrl.pathname.startsWith("/auth");
      const isAdminPage = request.nextUrl.pathname.startsWith("/admin");

      // 已登录用户访问登录/注册页 → 重定向到首页
      if (isAuthPage && isLoggedIn) {
        return Response.redirect(new URL("/", request.nextUrl));
      }

      // 管理员页面检查
      if (isAdminPage) {
        if (!isLoggedIn) return Response.redirect(new URL("/auth/login", request.nextUrl));
        if (!isAdmin) return Response.redirect(new URL("/", request.nextUrl));
      }

      return true;
    },
  },
  providers: [], // 在 auth.ts 中配置实际 provider，middleware 不需要
};
