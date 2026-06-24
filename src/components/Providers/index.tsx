"use client";

/**
 * 客户端 Provider 包装组件
 * SessionProvider 提供客户端 session 访问，Toaster 提供 toast 通知
 */
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: "14px",
            borderRadius: "8px",
          },
        }}
      />
    </SessionProvider>
  );
}
