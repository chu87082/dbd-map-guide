# 黎明杀机地图速查（DBD Map Guide）

面向《黎明杀机（Dead by Daylight）》新手与进阶玩家的**纯静态、离线可用**地图速查工具。零框架依赖、支持 PWA 离线缓存与局域网手机副屏。

## 主要功能

- **覆盖全面**：收录 45 张排位现役地图、1 张仅 2v8 地图（双翼警察局）及 1 张已下架地图（兰普金街），支持中英文名、简称与常见别名模糊搜索（如 `肉厂`、`小学`、`玉米`、`RPD`）。
- **多视角图源切换**：支持在 **2026 标准报点图（12 点钟通用标准）**、**等距立体图（SamoelColt）**、**官方多层平面（1F / 2F）** 与部分地图变种（I / II / III）之间一键切换，带可选 12 点刻度叠加与右下角小地图导航。
- **逃生者 / 杀手视角与分层说明**：按角色视角高亮重点图层（发电机、板区、窗、地窖、图腾、钩子、地下室、大门、地标），并区分固定建筑与随机板区，不画误导性的假点位。
- **自由打标与本地备份**：可在任意地图视图上点击放置、拖拽微调、编辑备注自定义标记，支持收藏、标记「已认熟 / 易迷路」并追踪排位认图进度；数据保存在浏览器本地，支持 JSON 一键导出/导入备份。
- **专注看图 & 键盘快捷键**：
  - `/`：快速聚焦搜索框
  - `+` / `-` / `0`：放大、缩小、复位视图
  - `F`：切换「专注看图」全宽模式
  - `Esc`：关闭弹层 / 退出打标 / 退出专注模式
  - `Delete`：删除当前选中的自定义标记
- **认路速成页**：自带 SVG 结构示意图，快速讲清主楼、小白房、长墙/短墙/LT 墙/四合院、大门/电机/地窖与时钟报点规则。
- **离线可用 & 手机副屏**：
  - 本机直接双击 `index.html` 即可离线浏览；
  - Windows 下运行 `start_lan_server.bat` 可开启局域网服务，点页面顶部「给手机看」扫码即可把手机/平板当副屏；
  - 部署到 GitHub Pages 后同样支持 Service Worker 全量缓存与扫码分享。

## 本地运行

1. **直接打开（最简单）**：下载本仓库后，直接双击 `index.html` 即可使用。
2. **开启局域网副屏服务**：
   - Windows：双击 `start_lan_server.bat`（优先使用 Node.js，未安装时自动回退到 PowerShell）。
   - 命令行：
     ```bash
     node tools/serve.mjs
     ```
   - 浏览器打开 `http://localhost:8765/`，手机连同一 Wi-Fi 后点击右上角「给手机看」扫码即可。

## 部署到 GitHub Pages

本项目为纯静态前端，无需任何构建步骤：

1. 将本仓库推送到 GitHub。
2. 打开仓库的 **Settings → Pages**。
3. 在 **Build and deployment** 中选择 **Deploy from a branch**，分支选 `main`、目录选 `/ (root)` 并保存。
4. 等待 1~2 分钟即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问（已附带 `.nojekyll` 跳过 Jekyll 构建）。

## 目录结构

```text
dbd-map-guide/
├── index.html              # 主页面与认路速成说明
├── css/app.css             # 样式与响应式/专注模式布局
├── js/
│   ├── app.js              # 路由、搜索、看图器、打标与备份逻辑
│   ├── data.js             # 地图、系列、祭品与图文数据
│   └── qrcode.js           # 离线二维码生成库
├── assets/                 # 地图图源与 PWA 图标
├── tools/
│   ├── serve.mjs           # Node.js 局域网静态服务器
│   └── serve.ps1           # PowerShell 备用局域网静态服务器
├── start_lan_server.bat    # Windows 一键启动脚本
├── sw.js                   # Service Worker 离线缓存
├── manifest.webmanifest    # PWA 清单
└── .nojekyll               # GitHub Pages 静态直出标记
```

## 图源与致谢

- **2026 标准报点图**：[hens333.com/callouts](https://hens333.com/callouts)（作者 Lethia、diesermerlin，抓取于 2026-12-13）
- **等距立体图**：SamoelColt（Steam 社区指南 `2899093390`，更新至 2025-09-27）
- **官方平面图**：Dead by Daylight Wiki（警察局、米德维奇小学等分层平面）
- **社区补充图**：Reddit 社区手绘/细化图（诡计妄念、哈茨霍恩商场等）

> 本项目为非官方玩家自制同人工具，游戏名称与相关素材版权归 Behaviour Interactive Inc. 及对应图源作者所有。
