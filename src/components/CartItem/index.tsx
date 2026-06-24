"use client";

/**
 * 购物车单项组件
 * 显示商品缩略图、名称、单价、数量选择器、小计
 */
import Link from "next/link";
import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { CartItemProps } from "./types";

export function CartItem({
  item,
  onChangeQuantity,
  onRemove,
  disabled = false,
}: CartItemProps) {
  const images: string[] = (() => {
    try {
      return JSON.parse(item.product.images);
    } catch {
      return [];
    }
  })();

  const subtotal = item.product.price * item.quantity;

  return (
    <div className="flex gap-4 rounded-xl border border-gray-100 bg-white p-4">
      {/* 商品图片 */}
      <Link
        href={`/products/${item.product.slug}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-50"
      >
        {images[0] ? (
          <img
            src={images[0]}
            alt={item.product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300 text-xs">
            暂无图片
          </div>
        )}
      </Link>

      {/* 商品信息 */}
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <Link
            href={`/products/${item.product.slug}`}
            className="text-sm font-medium text-gray-900 hover:text-blue-600 transition line-clamp-2"
          >
            {item.product.name}
          </Link>
          <p className="mt-1 text-sm text-gray-500">{formatPrice(item.product.price)}</p>
        </div>

        <div className="flex items-center justify-between">
          {/* 数量选择器 */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onChangeQuantity(item.id, item.quantity - 1)}
              disabled={disabled}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30 transition"
            >
              <MinusIcon size={16} />
            </button>
            <span className="min-w-[2rem] text-center text-sm font-medium text-gray-900">
              {item.quantity}
            </span>
            <button
              onClick={() => onChangeQuantity(item.id, item.quantity + 1)}
              disabled={disabled || item.quantity >= item.product.stock}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30 transition"
            >
              <PlusIcon size={16} />
            </button>
          </div>

          {/* 小计 + 删除 */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-red-600">
              {formatPrice(subtotal)}
            </span>
            <button
              onClick={() => onRemove(item.id)}
              disabled={disabled}
              className="rounded-lg p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-30 transition"
            >
              <Trash2Icon size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
