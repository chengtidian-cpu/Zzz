# Lens Zzz 的小屋 — GitHub Pages

由两个静态博客来源整合而成，适配仓库 **<https://github.com/chengtidian-cpu/Zzz>**。页面、样式、文章、图片与互动均由 GitHub Pages 静态托管。

- Blogger 原站：<https://wimzylens.blogspot.com/>（保留原网址与历史来源链接）
- 第二来源：<https://5c3eal.github.io/>（文章保留原文及来源链接）
- 共 **40 篇文章**：30 篇 Blogger + 10 篇第二来源；每篇都有本地封面，原文插图也随包保存。
- 分类只沿用 ZZZ 当前已有的分类名称；迁入文章映射到现有分类，不新增来源站点的分类标签。
- 9 条历史 Blogger 留言逐条注明来源；新评论计划使用本仓库的 Giscus / GitHub Discussions。
- 成人/强烈内容页有进入前确认；自杀、自伤、致醉植物及心理惊悚等敏感主题有提示。年龄确认是自我声明，并非实际年龄验证。
- 本站视觉与代码大量使用 AI 辅助；介意或忌讳 AI 内容者，请勿阅读。AI 生成内容可能有误，不构成事实依据或专业建议。
- 文章原有章节目录可见；无章节标题的长文提供按原文片段生成的阅读节点目录，手机端也可展开查看。
- 页眉语言菜单使用 Google Translate 网页翻译入口，可选英文、日文、繁体中文、韩文、西班牙文、法文、德文、俄文；翻译在新标签页打开，Google 会接收所访问的页面 URL 与内容。

## 部署到目标仓库

本包已将资源和站内链接适配到 GitHub Pages 项目站点路径 **`/Zzz/`**。

1. 将本压缩包解压，把压缩包根目录中的全部内容提交到 <https://github.com/chengtidian-cpu/Zzz> 的 `main` 分支根目录（不要多套一层目录）。
2. 在仓库 **Settings → Pages** 选择 **Deploy from a branch → main → /(root)**。
3. 发布地址应为 <https://chengtidian-cpu.github.io/Zzz/>。仓库需开启 Pages。

包内含 `.nojekyll`；不需要构建命令、Node 或服务器函数。`index.html` 为首页，`404.html` 为未找到页面。

## 评论设置（同一目标仓库）

`assets/js/comments-config.json` 已指向 `chengtidian-cpu/Zzz`，但 Giscus 需要真实的仓库 ID 与讨论分类 ID，因此当前保持 `enabled: false`。要启用：

1. 将仓库设为 **Public**，在 **Settings → General → Features** 开启 Discussions，并创建评论分类。
2. 在 <https://giscus.app/zh-CN> 选择 `chengtidian-cpu/Zzz`，取得 `repoId` 与 `categoryId`。
3. 将这些 ID 和分类名写入 `assets/js/comments-config.json`，把 `enabled` 设为 `true`，再提交。

Giscus 要求公开仓库并启用 Discussions。未完成设置前，页面会显示待绑定提示；历史 Blogger 留言只读保留，不会自动导入 Discussions。

## 本地预览

在解压目录运行：

```bash
python3 -m http.server 8080
```

然后访问 <http://localhost:8080/>。本地根路径预览不带项目站点前缀；GitHub Pages 发布后使用 `/Zzz/`。

## 内容与互动

- 全文目录（可筛选标题、年份、标签）、时间归档、标签索引、站内搜索、RSS、404
- 伪动态页面转场、随机文章、阅读目录与进度、字号与专注模式、图片灯箱、分享/收藏
- 首页可拖拽旋转的 CSS 3D 档案匣、低刺激 Hermann 网格视错觉；404 页面含键盘/触控信号搜救小游戏
- 暗亮主题、移动菜单、音乐播放器、3D 卡片倾斜、视差与彩蛋；尊重 `prefers-reduced-motion`
- 《昼之下》设定档案、20 件视觉馆藏、秘径罗盘
