
## 项目概述

Mini Mall — 微型电商项目。技术栈：Next.js 16 canary + TypeScript + Prisma 5 + SQLite + TailwindCSS 4。

功能模块：商品浏览（列表/详情/搜索/分类筛选）、用户注册登录、购物车、下单（模拟支付）、订单管理、后台管理（商品/订单/分类 CRUD）、心悦会员等级折扣。

## 沟通方式

- 默认中文回复；代码、命令、变量名、文件路径保持英文
- 结论先行，简洁直接，不先铺垫背景
- 不谄媚，不夸 "这是个很好的问题"，不以 "当然可以" 开头
- 给真实判断 —— 方案有问题直接指出，发现更好做法主动说明

## 编码规范

- TypeScript strict 模式（`tsconfig.json` 中 `strict: true`）
- UI 文案一律中文（按钮、标签、提示、错误信息等）
- 代码注释用中文

## Git

- 不自动 `git commit` 或 `git push`，除非我明确要求
- 提交前先展示将要提交的变更摘要
- commit message 使用简洁英文

## 红线操作

以下操作即使在 auto-accept 模式下也必须先问我：
- 删除文件、目录或 git 历史
- 修改 `.env`、密钥、token、证书、CI/CD 配置
- `git push`、`git rebase`、`git reset --hard`、强制推送
- 公开发布（`npm publish`、生产部署等）

## 架构约束

### Server Actions 集中管理
- 所有数据变更使用 Server Actions，存放在 `src/actions/`，按领域拆分（auth / products / categories / cart / orders / admin）
- 唯一 API Route 是 `/api/auth/[...nextauth]`（Auth.js 内部要求）
- Server Actions 中涉及管理员操作必须先调用 `auth()` 校验角色

### 组件规范
- React 组件放在 `src/components/{ComponentName}/`，包含 `index.tsx` + `types.ts` + `{ComponentName}.test.tsx`
- 函数式组件 + TypeScript + 命名导出 + JSDoc 注释
- TailwindCSS 4 处理所有样式，不额外创建 CSS 文件
- 数据展示优先 Server Component，交互用 Client Component（标记 `"use client"`）

### 数据库
- SQLite 单文件，Prisma 5 ORM，Prisma Client 单例（`src/lib/prisma.ts`）
- 商品图片和收货地址用 JSON 字符串存 TEXT 列，不拆独立表
- `OrderItem.unitPrice` 是下单时价格快照，商品价格变动不影响历史订单

### 购物车
- 必须登录后使用，数据存 `CartItem` 表
- 客户端通过 `useCart` hook 调用 Server Actions，`revalidatePath("/cart")` 刷新

### 认证与权限
- Auth.js v5（Credentials Provider + Prisma Adapter）
- 管理员两层保护：`middleware.ts` 检查 `/admin/*` 路由 + Server Action 内角色校验

### 会员等级（心悦）
- NONE → XINYUE_1（累计 ¥8,000 / 9.8折）→ XINYUE_2（¥80,000 / 9.5折）→ XINYUE_3（¥800,000 / 9折）
- 下单时根据当前等级计算折扣：`subtotal`（原价）+ `discount`（折扣额）+ `total`（实付）
- 订单确认后更新 `user.totalSpent`，达标自动升级

## 目录结构

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/login,register
│   ├── products/[slug]
│   ├── cart, checkout, orders/[id]
│   ├── admin/products,orders,categories
│   └── api/auth/[...nextauth]
├── components/             # 每个组件独立目录（index.tsx + types.ts + test）
├── actions/                # Server Actions（auth/products/categories/cart/orders/admin）
├── lib/                    # prisma.ts, auth.ts, auth.config.ts, utils.ts, constants.ts, validations/
├── hooks/                  # useCart.ts, useDebounce.ts
├── types/                  # 共享类型
└── middleware.ts           # 管理员路由保护
```

## 路由权限

| 路由 | 权限 | 渲染策略 |
|------|------|---------|
| `/`, `/products`, `/products/[slug]` | 公开 | Server |
| `/auth/login`, `/auth/register` | 公开 | Client |
| `/cart`, `/checkout`, `/orders`, `/orders/[id]` | 登录 | Client(购物车/结账) + Server(订单) |
| `/admin/*` | 管理员 | Server + Client |
| `/api/auth/[...nextauth]` | 公开 | API Route |

## Superpowers-ZH 框架

项目已安装 20 个 skills，位于 `.claude/skills/` 目录。

### 核心原则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令
5. **使用 Skill 工具加载 skill** — 不要用 Read 工具读取 SKILL.md 文件

### 可用 Skills

| Skill | 触发条件 |
|-------|----------|
| brainstorming | 创建功能、构建组件、添加功能或修改行为之前 |
| writing-plans | 有多步骤需求时，在写代码之前 |
| executing-plans | 有书面实现计划需要在单独会话中执行 |
| test-driven-development | 实现功能或修复 bug 时，写代码前先写测试 |
| systematic-debugging | 遇到 bug、测试失败或异常行为时 |
| requesting-code-review | 完成任务、实现重要功能或合并前 |
| receiving-code-review | 收到代码审查反馈后 |
| verification-before-completion | 声称工作完成前，必须运行验证 |
| dispatching-parallel-agents | 2 个以上独立可并行的任务 |
| subagent-driven-development | 执行包含独立任务的实现计划 |
| finishing-a-development-branch | 实现完成、测试通过、需要决定如何集成 |
| using-git-worktrees | 需要与当前工作区隔离的功能开发 |
| using-superpowers | 开始对话时确立如何使用 skill |
| workflow-runner | 提供 .yaml 工作流文件或多角色协作 |
| writing-skills | 创建/编辑/验证 skill 时 |
| mcp-builder | 构建 MCP 服务器 |
| chinese-code-review | 手动 /chinese-code-review |
| chinese-commit-conventions | 手动 /chinese-commit-conventions |
| chinese-documentation | 手动 /chinese-documentation |
| chinese-git-workflow | 手动 /chinese-git-workflow |

### 自定义 Skills

- **react-component**: 创建 React 组件时严格遵循 `.claude/skills/react-component/SKILL.md` 中的规范
