/** Pagination 组件 Props */
export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** 基础路径，查询参数会拼接在此之后 */
  basePath?: string;
  /** 需要保留的其他查询参数（如 status） */
  searchParams?: Record<string, string>;
}
