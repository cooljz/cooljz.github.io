# cooljz.github.io

个人网站与项目实验室，基于 Astro 7 静态构建，部署在 GitHub Pages。

## 特性

- **双气质主题**：默认跟随操作系统明暗偏好，支持手动切换（暖纸编辑部 / 深夜硬件工作台），`localStorage` 键名统一带 `cooljz-site:` 前缀以隔离同源子项目存储。
- **可交互 MDX 积木**：内置 `Sidenote`（Tufte 页边旁注）、`Callout`（实证语义提示）、`DecisionLog`（架构取舍记录）、`MetricStrip`、`DataChart`（轻量交互 SVG 图表）与 `InteractiveFrame`（按需加载同源演示）。
- **构建期自动封面与 AI 端点**：自动生成 `/og/*.png` 分享图、`/llms.txt`、`/llms-full.txt`、`/agent-spec.md`、每篇内容的 `.md` 源码端点与 `⌘K` 全文搜索索引。
- **多通道发布流**：支持本地 Agent（见 [AGENTS.md](./AGENTS.md)）、GitHub Issue `ai-publish` 自动开 PR、以及 `Import GitHub Project` 一键导入外部仓库为项目展示页。

## 常用命令

```bash
npm run dev            # 本地开发预览
npm run verify         # 校验内容/脱敏红线并执行完整构建
npm run new:post -- --slug hello --title "标题"
npm run import:repo -- cooljz/<repo>
```
