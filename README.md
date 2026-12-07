# EVE 工具箱（New Eden Tools）

参考 [菜鸟工具（jyshare.com）](https://www.jyshare.com/) 的高密度聚合导航体验，专为 **《EVE Online》欧服（宁静）与国服（晨曦 / 曙光）** 飞行员打造的开源工具聚合导航站。

默认采用菜鸟工具经典的 **清爽浅色模式**，同时支持一键切换为 **EVE 科幻深空暗色主题**。

## 核心特性

- **菜鸟工具式高效布局**：左侧固定分类导航（带滚动联动高亮与一键定位）、顶部全局实时搜索（支持 `/` 与 `Ctrl+K` 快捷键）、响应式分栏卡片网格（支持标准 / 紧凑双视图）。
- **国服与欧服双生态覆盖**：内置 9 大核心玩法分类、71 个精选活跃 EVE 站点与离线/ESI 开源工具（已主动剔除多开预览与频道预警等高风控软件），支持按 **国服 / 欧服 / 全服通用** 以及 **精选 / 中文界面 / 桌面客户端 / 开源项目** 快速筛选。
- **本地收藏、历史与备份恢复**：所有收藏、最近访问记录与自定义链接保存在浏览器 `localStorage`，支持一键导出 / 导入 JSON 备份文件，轻松跨设备同步。
- **自定义军团/私人链接**：支持飞行员自由添加与编辑军团 Auth、SeAT、私有虫洞图谱或联盟市场链接。
- **实时 EVE 时间（UTC）与维护倒计时**：顶部状态栏常驻新伊甸时间，点击可查看欧服宁静（11:00 UTC）与国服晨曦（11:00 CST）例行维护倒计时并一键复制时间戳。

## 技术栈

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- Lucide Icons

## 本地开发

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器
pnpm dev

# 类型检查与生产构建
pnpm build

# 本地预览生产构建结果
pnpm preview
```

## 目录结构

```text
eve-tools/
├── public/
│   └── favicon.svg           # 星门几何图标
├── src/
│   ├── components/           # 顶栏、侧边栏、卡片、详情/添加/备份/时钟弹窗
│   ├── data/
│   │   ├── categories.ts     # 9 大 EVE 工具分类配置
│   │   └── tools.ts          # 精选 EVE 工具清单（新增收录直接编辑此处）
│   ├── hooks/
│   │   ├── useEveToolsState.ts # 全局筛选、收藏、历史与备份状态管理
│   │   └── useLocalStorage.ts
│   ├── types/
│   │   └── tool.ts           # TypeScript 数据模型定义
│   ├── utils/
│   │   └── iconMap.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── pnpm-workspace.yaml
└── vite.config.ts
```

## 如何新增内置工具

直接编辑 [`src/data/tools.ts`](./src/data/tools.ts)，按 `EveTool` 接口结构追加条目即可，页面分类计数、全站搜索与服务器筛选都会自动生效。

## 部署

构建产物为纯静态文件（位于 `dist/`），配置了相对路径 `base: './'`，可直接部署到 **腾讯云静态托管 / EdgeOne Pages**、**GitHub Pages**、**Cloudflare Pages**、**Vercel**、**Netlify** 或任意静态文件服务器；Windows 本地也可直接双击根目录的 `启动EVE工具箱.bat` 一键打开浏览。

## 开源协议与版权声明

- 本项目源代码基于 [MIT License](./LICENSE) 开源，欢迎飞行员或军团保留版权声明后自由修改与自部署使用。
- `public/icons/` 中缓存的第三方站点 Favicon / Logo 图标版权仍归各原站点及版权方所有，仅用于导航卡片识别展示。
- **EVE Online** 及相关商标版权归 **Fenris Creations** 及相关官方版权方所有，本站为独立玩家维护的非官方聚合导航站，不承担因使用第三方工具产生的账号风控或封禁责任。

---

Fly Safe o7
