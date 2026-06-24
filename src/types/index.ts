// 共享 TypeScript 类型声明

// 扩展 Auth.js 的 Session 和 JWT 类型
declare module "next-auth" {
  interface User {
    role?: string;
    membershipLevel?: string;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      membershipLevel: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    membershipLevel?: string;
  }
}
