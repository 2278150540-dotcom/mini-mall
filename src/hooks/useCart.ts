"use client";

/**
 * 购物车 Hook
 * 封装 Server Action 调用，提供加载状态和错误处理
 */
import { useState, useCallback, useTransition } from "react";
import { addToCart, updateQuantity, removeFromCart } from "@/actions/cart";
import toast from "react-hot-toast";

export function useCart() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  /** 加入购物车 */
  const addItem = useCallback(
    async (productId: string, quantity: number = 1) => {
      setError(null);
      return new Promise<boolean>((resolve) => {
        startTransition(async () => {
          const result = await addToCart(productId, quantity);
          if (result.error) {
            setError(result.error);
            toast.error(result.error);
            resolve(false);
          } else {
            toast.success("已加入购物车");
            resolve(true);
          }
        });
      });
    },
    [],
  );

  /** 修改数量 */
  const changeQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      setError(null);
      return new Promise<boolean>((resolve) => {
        startTransition(async () => {
          const result = await updateQuantity(cartItemId, quantity);
          if (result.error) {
            setError(result.error);
            toast.error(result.error);
            resolve(false);
          } else {
            resolve(true);
          }
        });
      });
    },
    [],
  );

  /** 移出购物车 */
  const removeItem = useCallback(
    async (cartItemId: string) => {
      setError(null);
      return new Promise<boolean>((resolve) => {
        startTransition(async () => {
          const result = await removeFromCart(cartItemId);
          if (result.error) {
            setError(result.error);
            toast.error(result.error);
            resolve(false);
          } else {
            toast.success("已移出购物车");
            resolve(true);
          }
        });
      });
    },
    [],
  );

  return {
    addItem,
    changeQuantity,
    removeItem,
    isPending,
    error,
  };
}
