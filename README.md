# 我的知识库

用 [VitePress](https://vitepress.dev) 搭建。笔记写在 `content/` 里，用 Obsidian 编辑，push 到 GitHub 后自动发布成网站。

## 日常使用

1. 用 Obsidian「打开文件夹作为仓库」，选择 `content/` 文件夹
2. 新建笔记 → Cmd+P →「模板：插入模板」→ 选择 算法 / 概念 / 项目 模板
3. 写完后删掉 frontmatter 里的 `draft: true`，笔记才会发布
4. 本地预览（第一次先运行 `npm install`）：

   ```bash
   npm run dev
   ```

   然后打开 http://localhost:5199/knowledge-base/ 。保存笔记后浏览器会自动刷新，按 `Ctrl + C` 停止。

## 支持的写法

| 写法 | 效果 |
| ---- | ---- |
| `[[Dijkstra]]` | 链接到另一篇笔记，只写文件名就行 |
| `[[Dijkstra\|最短路]]` | 链接显示成"最短路" |
| `![[图片.png]]` | 显示 `content/public/attachments/` 里的图片（Obsidian 粘贴图片时会自动放在这里） |
| `> [!abstract] 一句话` | 彩色提示框 |
| `> [!question]- 问题` | 可折叠的自测题，点击才展开答案 |
| `$O(n \log n)$` | 数学公式 |
| ` ```mermaid ` | 流程图 |

链接到草稿或还没写的笔记时，网页上会显示成灰色虚线文字，不会报错。

## 目录约定

| 目录 | 内容 |
| ---- | ---- |
| `content/algorithms/` | 算法（按 图论 / DP / ... 分子目录） |
| `content/agent/` | Agent 相关 |
| `content/cs-basics/` | 计算机基础 |
| `content/projects/` | 项目复盘 |
| `content/cheatsheets/` | 速查表 |
| `content/templates/` | 笔记模板（不会发布） |
| `content/private/` | 草稿（不会发布，也不进 git） |
| `content/public/` | 图片、图标等静态文件 |

侧边栏和顶部导航按文件夹自动生成。新建文件夹时，在里面放一个 `index.md` 并写上 `title`，它就会成为一个分类；`order` 越小排得越靠前。

## 网站设置

都在 [.vitepress/config.mts](.vitepress/config.mts) 最上面的 `SITE` 里：

- `url` / `base`：部署后的网址
- `github`：右上角的 GitHub 链接
- `umamiWebsiteId`：网站统计，见下文

字体在 [.vitepress/theme/custom.css](.vitepress/theme/custom.css) 里改。

## 网站统计（Umami）

1. 在 https://cloud.umami.is 免费注册
2. 添加网站，域名填你的 GitHub Pages 地址
3. 把得到的 Website ID 填进 `config.mts` 的 `umamiWebsiteId`，push 即可

之后在 Umami 后台就能看到访问量、来源和热门页面。

## 社交分享图

每次构建都会给每个页面生成一张分享卡片（`og/*.png`），把链接发到微信、Twitter 等地方时会显示标题和"一句话"摘要。不需要额外操作。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个仓库，例如 `knowledge-base`（Public，不要勾选 README）
2. 修改 `config.mts` 里的 `url` 为 `https://你的用户名.github.io`；如果仓库名不是 `knowledge-base`，同时修改 `base`
3. 推送：

   ```bash
   git add -A && git commit -m "init knowledge base"
   git remote add origin https://github.com/你的用户名/knowledge-base.git
   git push -u origin main
   ```

4. 在仓库 Settings → Pages → Source 中选择「GitHub Actions」
5. 之后每次 push 都会自动更新网站
