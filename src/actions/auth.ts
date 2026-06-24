"use server";

// 认证相关 Server Actions — 注册、登录、登出
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import bcrypt from "bcryptjs";

/**
 * 用户注册
 * 创建新用户后自动登录
 */
export async function register(formData: FormData) {
  // 解析并校验表单数据
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const { name, email, password } = parsed.data;

  // 检查邮箱是否已注册
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return { error: "该邮箱已被注册" };
  }

  // 创建用户，密码哈希存储
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  // 注册成功后自动登录
  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      return { error: "注册成功，但自动登录失败，请手动登录" };
    }

    return { success: true };
  } catch {
    return { error: "注册成功，但自动登录失败，请手动登录" };
  }
}

/**
 * 用户登录
 * Auth.js v5 beta: signIn 即使 redirect: false 也可能抛出 CredentialsSignin
 */
export async function login(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const { email, password } = parsed.data;

  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      return { error: "邮箱或密码错误" };
    }

    return { success: true };
  } catch {
    // Auth.js v5 beta 在 credentials 失败时抛出而非返回 { error }
    return { error: "邮箱或密码错误" };
  }
}

/**
 * 用户登出
 */
export async function logout() {
  await signOut({ redirect: false });
}
