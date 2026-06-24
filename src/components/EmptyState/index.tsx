/**
 * 空状态占位组件
 * 列表无数据时显示
 */
import { PackageOpenIcon } from "lucide-react";
import type { EmptyStateProps } from "./types";

export function EmptyState({ message = "暂无数据" }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <PackageOpenIcon size={48} strokeWidth={1.5} />
      <p className="mt-4 text-sm">{message}</p>
    </div>
  );
}
