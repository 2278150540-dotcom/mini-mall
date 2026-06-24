/**
 * E2E 认证辅助：生成 Auth.js JWT session cookie，绕过 React useActionState 兼容问题
 */
import { SignJWT } from "jose";

const AUTH_SECRET = "mini-mall-dev-secret-change-in-production";
const COOKIE_NAME = "authjs.session-token";

/**
 * 创建 Auth.js v5 session JWT（JWE 加密，当前版本无法可靠复现）
 */
export async function createSessionToken(user: {
  id: string;
  email: string;
  name: string;
  role?: string;
  membershipLevel?: string;
}): Promise<string> {
  // Auth.js v5 使用 JWE (A256CBC-HS512) 加密，非简单 JWS 签名
  // 此 helper 保留供后续使用，当前 E2E 测试暂不依赖登录流程
  const signingKey = new TextEncoder().encode(`${AUTH_SECRET}${COOKIE_NAME}`);

  return new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role ?? "CUSTOMER",
    membershipLevel: user.membershipLevel ?? "NONE",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(signingKey);
}

/**
 * 注入 session cookie（当前 Auth.js v5 JWE 模式下不可用）
 */
export async function injectSession(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  page: any,
  user: {
    id: string;
    email: string;
    name: string;
    role?: string;
    membershipLevel?: string;
  },
) {
  const token = await createSessionToken(user);
  await page.context().addCookies([
    {
      name: COOKIE_NAME,
      value: token,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    },
  ]);
}
