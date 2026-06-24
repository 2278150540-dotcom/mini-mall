# 🛒 Mini Mall

微型电商项目，基于 Next.js 16 + TypeScript + Prisma 5 + SQLite + TailwindCSS 4。

## 功能

- **商品浏览** — 列表、详情、搜索、分类筛选、分页
- **用户认证** — 注册、登录、登出（Auth.js v5 + Credentials）
- **购物车** — 登录后使用，增删改查
- **下单支付** — 收货地址 → 订单确认 → 支付确认页
- **订单管理** — 订单历史、状态流转
- **心悦会员** — 累计消费升级（¥8k → 9.8折 → ¥80k → 9.5折 → ¥800k → 9折），下单自动折扣
- **后台管理** — 仪表盘、商品 CRUD、订单管理、分类管理

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16 canary (Turbopack) |
| 语言 | TypeScript (strict) |
| ORM | Prisma 5 |
| 数据库 | SQLite |
| 样式 | TailwindCSS 4 |
| 认证 | Auth.js v5 (Credentials + JWT) |
| 校验 | Zod |
| 图标 | Lucide React |
| 通知 | react-hot-toast |
| 测试 | Vitest + Playwright |

## 快速开始

```bash
# 安装依赖
npm install

# 初始化数据库 + 种子数据
npx prisma migrate dev --name init
npm run db:seed

# 启动开发服务器
npm run dev
```

打开 `http://localhost:3000`

## 测试账号

| 角色 | 邮箱 | 密码 | 会员 |
|------|------|------|------|
| 管理员 | `admin@minimall.com` | `admin123` | 心悦3级 (9折) |
| 测试用户 | `test@minimall.com` | `123456` | 心悦1级 (9.8折) |

## 命令

```bash
npm run dev          # 开发服务器 (Turbopack)
npm run build        # 生产构建
npm run db:migrate   # 数据库迁移
npm run db:seed      # 种子数据
npm run db:studio    # Prisma Studio

npx vitest run       # 单元测试 (68 tests)
npx playwright test  # E2E 测试 (8 tests)
```

## 目录结构

```
src/
├── app/                    # App Router 页面
│   ├── (auth)/login,register
│   ├── products/[slug]
│   ├── cart, checkout
│   ├── orders/[id], orders/[id]/pay
│   └── admin/              # 后台管理
├── components/             # 19 个组件，每个独立目录
├── actions/                # Server Actions（auth/products/categories/cart/orders/admin）
├── lib/                    # prisma, auth, utils, constants, validations
├── hooks/                  # useCart, useDebounce
├── types/                  # 共享类型
└── proxy.ts               # 路由保护中间件
```

## 架构

- **Server Actions** — 所有数据变更使用 `"use server"`，无 REST API
- **Server Components** — 数据展示默认服务端渲染
- **Client Components** — 仅交互组件标记 `"use client"`
- **双层权限** — middleware (`proxy.ts`) + Server Action 内角色校验
- **价格快照** — `OrderItem.unitPrice` 记录下单时价格

## 订单流程

```
结账表单 → 创建订单(PENDING) → 支付确认页 → 确认支付 → CONFIRMED → 更新会员等级
```

## License

MIT
