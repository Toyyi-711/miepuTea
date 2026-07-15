# 咩噗茶 · 新国潮电商 Demo

一个前后端分离的轻量电商练手项目:首页 · 分类 · 商品 · 搜索 · 购物车 · 下单 · 订单全流程。

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | Vue 3 · Vue Router 4 · Vite 6 · 原生 composables + `fetch` |
| 后端 | Express 4 · sql.js (内存 SQLite) · cors · morgan |
| 数据 | SQLite (`data/data.db`) |

## 截图预览

**搜索流程**

![首页-热搜聚焦](shots-search/A-home-focus-hot.png)
![键入-实时建议](shots-search/B-typing-live-suggest.png)
![提交-热门结果](shots-search/C-after-hot-submit.png)
![分类筛选](shots-search/E-category-filter.png)

**下单流程**

![购物车](screenshots/flow/01-cart.png)
![结算](screenshots/flow/02-checkout.png)
![订单详情-待支付](screenshots/flow/03-order-detail-pending.png)
![订单列表](screenshots/flow/04-order-list.png)
![订单详情-已取消](screenshots/flow/05-order-detail-cancelled.png)

## 快速开始

> 需 Node.js 18+。**先启后端,再启前端** — 前端通过 Vite 代理 `/api` 到 `localhost:3001`。

### 1. 后端 (端口 3001)

```bash
cd data
npm install
npm run seed   # 首次启动: 用 seed.js 重建 data.db 并灌入示例数据
npm run dev
```

健康检查: `curl http://localhost:3001/api/health`

### 2. 前端 (端口 5173)

```bash
cd ecommerce-home
npm install
npm run dev
```

访问 http://localhost:5173 。

### 3. 生产构建

```bash
cd ecommerce-home
npm run build      # 输出到 dist/
npm run preview    # 本地预览构建产物
```

## API 概览

所有路由统一挂载在 `/api` 前缀下,购物车与订单通过 `session_id` 区分用户。

| 模块 | 方法 / 路径 | 说明 |
| --- | --- | --- |
| 健康 | `GET /api/health` | 后端存活检查 |
| 分类 | `GET /api/categories` | 全部分类 |
| 分类 | `GET /api/categories/:code/sub` | 某分类下子分类与商品 |
| 商品 | `GET /api/products` | 列表(分类 / 关键字 / 分页参数) |
| 商品 | `GET /api/products/search?q=` | 全文搜索(含热搜、联想) |
| 商品 | `GET /api/products/:id` | 详情 |
| 购物车 | `GET /api/cart?session_id=` | 当前购物车 |
| 购物车 | `POST /api/cart/items` | 加购 |
| 购物车 | `PATCH /api/cart/items/:id` | 改数量 |
| 购物车 | `DELETE /api/cart/items/:id` | 移除单条 |
| 购物车 | `DELETE /api/cart` | 清空 |
| 订单 | `POST /api/orders` | 提交订单 |
| 订单 | `GET /api/orders?session_id=` | 订单列表 |
| 订单 | `GET /api/orders/:id` | 订单详情 |
| 订单 | `PATCH /api/orders/:id` | 状态变更(支付/取消) |

## 目录结构

```
mieputea/
├── ecommerce-home/            # Vue 3 前端
│   └── src/
│       ├── api/               #   接口封装
│       ├── components/        #   通用组件
│       ├── composables/       #   复用逻辑 (useCart / useSearch …)
│       ├── router/            #   路由表
│       ├── views/             #   页面 (Home / Search / Cart / Order …)
│       └── styles/            #   全局样式
├── data/                      # Express 后端
│   ├── server.js              #   入口
│   ├── src/
│   │   ├── db.js              #   sql.js 封装与 schema
│   │   ├── seed.js            #   示例数据灌入
│   │   ├── middleware/        #   session_id 等
│   │   └── routes/            #   业务路由
│   └── data.db                #   SQLite 数据库 (运行 seed 后生成)
├── scripts/
│   └── search-test.mjs        # 搜索功能联调脚本
├── screenshots/               # 下单流程截图 (验收用)
└── shots-search/              # 搜索功能截图 (验收用)
```

## 备注

- `data/data.db` 由 `npm run seed` 生成,已被 `.gitignore` 忽略;若需重置,删除文件后再次执行 `seed`。
- 前端开发服务器在 `vite.config.js` 中将 `/api` 代理到 `http://localhost:3001`,**勿**直接在前端代码里写死 3001。
- `screenshots/` 与 `shots-search/` 为功能验收截图,方便回顾各页面在标准场景下的渲染效果。