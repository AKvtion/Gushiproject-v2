# 古诗文后台管理系统（Gushiproject-v2）

古诗文后台管理前端，使用 Vue 2.7、Vue Router 3、Element UI、Axios 和 ECharts 构建，支持古诗、诗句、轮播图、用户管理以及数据概况展示。

> 这是管理后台前端仓库。Spring Boot 后端在 [AKvtion/GushiSpringboot](https://github.com/AKvtion/GushiSpringboot)，需要单独启动。

## 技术栈

| 类别 | 技术 |
|---|---|
| 框架 | Vue 2.7（Options API）、Vue Router 3（history 模式） |
| UI 与图表 | Element UI、Font Awesome、ECharts 5（按需引入） |
| 请求 | Axios 1.x，统一鉴权、错误提示、超时和数据解包 |
| 构建 | Vite 7、Dart Sass |
| 质量 | ESLint、Vitest、jsdom、Vue Test Utils |

## 环境要求

- Node.js 20.19+ 或 22.12+（开发环境使用 Node 24.18 验证）
- npm 9 或更高版本
- 可用的后端服务，默认地址 `http://localhost:8081`

## 快速开始

```bash
npm ci
npm run dev
```

开发服务器默认代理 `/api` 到 `http://localhost:8081`，并去掉 `/api` 前缀，例如：

- 浏览器请求：`/api/gushi/queryAll?pageNum=1&pageSize=10`
- 后端接收：`/gushi/queryAll?pageNum=1&pageSize=10`

需要自定义时，把 [.env.example](./.env.example) 复制为 `.env.local` 并修改对应变量。`.env.local` 已被忽略，不要提交密码、令牌等敏感信息。

## 常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建，输出到 `dist/` |
| `npm run preview` | 本地预览生产构建 |
| `npm run lint` | ESLint 静态检查 |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run test:watch` | 监听模式运行测试 |

## 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | 浏览器请求的 API 基础路径 |
| `VITE_API_TIMEOUT_MS` | `15000` | 请求超时时间（毫秒） |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:8081` | 仅开发环境的代理目标 |
| `VITE_ENABLE_ADMIN_REGISTRATION` | `false` | 是否显示并注册公开管理员注册页，默认关闭 |

## 目录结构

```text
src/
├── api/                 # 接口封装：CRUD 工厂、登录、图表数据
├── assets/              # 样式和图片
├── components/
│   ├── common/CrudManager.vue  # 配置驱动的查询、分页和增删改组件
│   ├── dataAnalysis/    # ECharts 数据概况
│   └── ...              # 登录、注册、布局等页面
├── config/resources.js  # 各资源的列、表单、校验和表单工厂
├── router/              # 路由表与纯函数导航守卫
├── utils/               # 会话、校验、URL 白名单、响应归一化等
├── plugins/element.js   # Element UI 组件注册
├── service.js           # Axios 实例与请求/响应拦截器
├── main.js
└── App.vue
tests/                   # 单元测试
```

## 本次优化要点

- 用户列表不再展示密码，删除了会输出密码或整行用户数据的调试日志。
- 管理员公开注册入口默认关闭；登录退出只管理本应用自己的会话键。
- 修复新增用户/轮播图表单的数据模型，四个管理页统一复用 `CrudManager`，不再复制粘贴数百行代码。
- 按后端真实接口修正分页与搜索：列表使用 `pageNum/pageSize` 服务端分页，按名称搜索解析 `{ data, total }`，并为搜索配合前端分页。
- 轮播图移除误指向用户接口的查询，只保留真实可用的新增、编辑、删除、分页；外部链接只允许 `http/https` 并加 `noopener noreferrer`。
- 请求层统一解包、提示错误、处理 401，超时改为可配置，成功提示只由业务页面触发。
- 表单校验与服务端限制对齐：用户名、密码、手机号、邮箱、整数排序值、图片/外链地址都有明确规则。
- ECharts 改为按需引入，在 `mounted` 后初始化并在销毁时释放，补上 resize。
- 迁移到 Vite 7 + Vue 2.7，升级 ECharts 6、Vitest 4、ESLint 9，移除 `node-sass`、Vue CLI 4、Babel 配置、旧构建压缩包、旧静态页面和备份代码，保证在 Node 24 下可安装、可构建。
- 增加 Vitest 测试覆盖校验、URL 白名单、响应归一化、路由守卫、表单配置和 API 契约。

## 安全说明（重要）

1. **前端路由守卫不是权限边界。** 当前前端把 token 放在 `localStorage` 并随自定义 `token` 请求头发送，这是为兼容现有后端做的折中。后端必须对每个管理接口强制校验 Sa-Token、角色和资源权限；生产环境建议升级为 `HttpOnly + Secure + SameSite` Cookie，并处理 CSRF 和 token 过期。
2. **公开管理员注册默认关闭。** 仅把 `VITE_ENABLE_ADMIN_REGISTRATION` 设为 `true` 只会让前端显示注册页；如果后端 `/pManager/register` 仍可匿名调用，风险并没有消失。后端应先增加邀请码/审批/限流等措施，再考虑开启。
3. **后端仍可能返回密码哈希。** 前端已不展示也不在编辑时回传 `password`，但真正安全需要后端返回 DTO 并彻底移除该字段。当前后端使用弱哈希，建议迁移到 Argon2/bcrypt 并重新哈希。
4. **后端仓库还存在其他需要单独治理的安全问题。** 例如管理接口鉴权覆盖不足、配置中的敏感信息和日志输出等。本次只修改前端仓库，不能替代后端安全整改；如果数据库口令曾被提交到公开仓库，请立即轮换并清理 Git 历史。
5. 前端的校验只改善用户体验，所有输入和业务规则仍必须由后端再次验证。

## 生产部署

```bash
npm ci
npm run build
```

把生成的 `dist/` 交给 Nginx 或 CDN。路由使用 history 模式，必须为未知路径回退到 `index.html`，并把 `/api/` 转发到后端。Nginx 示例：

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/gushi-admin/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8081/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

不要把 `http-server` 当作正式生产服务器，也不要将 token、数据库口令等放在 `VITE_*` 变量里（这些值会被打包进浏览器代码）。

## 效果图

![系统架构图](./assets/wps1.jpg)

![古诗管理](./assets/wps3.jpg)

![数据概况](./assets/data.png)
