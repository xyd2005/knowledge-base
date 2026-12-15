import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type HeadConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import callouts from 'markdown-it-obsidian-callouts'
import matter from 'gray-matter'
import { scanNotes, SRC_DIR, IGNORED_DIRS, type Note } from './lib/notes'
import { buildSidebar, buildNav } from './lib/sidebar'
import { wikilinks } from './lib/wikilinks'
import { renderOgImage } from './lib/og'

// ======================= 常改的设置 =======================
const SITE = {
  title: '我的知识库',
  description: '算法、Agent、计算机基础的学习笔记',
  // 部署后改成你的网址，例如 https://zhangsan.github.io
  url: 'https://xyd2005.github.io',
  // 仓库名，前后都要有 /。如果仓库名是 用户名.github.io，这里改成 '/'
  base: '/knowledge-base/',
  // 你的 GitHub 主页，显示在右上角
  github: 'https://github.com/xyd2005',
  // 网站统计（Umami）：在 https://cloud.umami.is 免费注册 → 添加网站 → 把 Website ID 填在这里。
  // 留空就不统计。
  umamiWebsiteId: '',
  umamiScript: 'https://cloud.umami.is/script.js',
}
// ==========================================================

const allNotes = scanNotes()
const notes = allNotes.filter((n) => !n.draft)
const byRel = new Map(notes.map((n) => [n.rel, n]))
const titleOfDir = (dir: string) => byRel.get(`${dir}/index.md`)?.title ?? dir.split('/').pop()!

/** 面包屑式的分类名，例如 "算法 / 图论" */
function sectionOf(note: Note): string {
  const dirs = note.rel.split('/').slice(0, -1)
  if (note.rel.endsWith('index.md')) dirs.pop()
  return dirs.map((_, i) => titleOfDir(dirs.slice(0, i + 1).join('/'))).join(' / ')
}

const ogPath = (route: string) =>
  'og/' + (route === '/' ? 'index' : route.endsWith('/') ? route.slice(1) + 'index' : route.slice(1)) + '.png'

const head: HeadConfig[] = [['link', { rel: 'icon', type: 'image/svg+xml', href: `${SITE.base}favicon.svg` }]]
if (SITE.umamiWebsiteId) {
  head.push(['script', { defer: '', src: SITE.umamiScript, 'data-website-id': SITE.umamiWebsiteId }])
}

export default withMermaid(
  defineConfig({
    lang: 'zh-CN',
    title: SITE.title,
    description: SITE.description,
    base: SITE.base,
    srcDir: 'content',
    // 不发布：模板、草稿文件夹、以及 frontmatter 里写了 draft: true 的笔记
    srcExclude: [
      ...IGNORED_DIRS.map((d) => `${d}/**`),
      ...allNotes.filter((n) => n.draft).map((n) => n.rel),
    ],
    cleanUrls: true,
    lastUpdated: true,
    head,
    sitemap: { hostname: SITE.url + SITE.base },

    markdown: {
      math: true,
      lineNumbers: true,
      gfmAlerts: false, // 交给 Obsidian callout 插件统一处理
      config(md) {
        md.use(callouts)
        md.use(wikilinks, notes)
      },
    },

    themeConfig: {
      nav: buildNav(notes),
      sidebar: buildSidebar(notes),
      socialLinks: [{ icon: 'github', link: SITE.github }],
      outline: { level: [2, 3], label: '本页目录' },
      docFooter: { prev: '上一篇', next: '下一篇' },
      lastUpdated: { text: '最后更新', formatOptions: { dateStyle: 'medium' } },
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色模式',
      darkModeSwitchTitle: '切换到深色模式',
      sidebarMenuLabel: '目录',
      returnToTopLabel: '回到顶部',
      notFound: { title: '页面不存在', quote: '可能还没写，或者还是草稿。', linkText: '回到首页' },
      footer: { message: '学过的，都能找回来。' },
      search: {
        provider: 'local',
        options: {
          miniSearch: {
            options: {
              // 按中文词语切分，默认分词器只认空格，搜不到中文
              tokenize: (text: string) =>
                Array.from(new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text))
                  .filter((s) => s.isWordLike)
                  .map((s) => s.segment.toLowerCase()),
            },
            searchOptions: { prefix: true, fuzzy: 0.1, combineWith: 'AND' },
          },
          translations: {
            button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
            modal: {
              displayDetails: '显示详细列表',
              resetButtonTitle: '清除',
              backButtonTitle: '关闭',
              noResultsText: '没有找到结果',
              footer: { selectText: '打开', navigateText: '切换', closeText: '关闭' },
            },
          },
        },
      },
    },

    // 没写 description 的笔记，用"一句话"作为页面描述
    transformPageData(pageData) {
      const note = byRel.get(pageData.relativePath)
      if (note && !pageData.frontmatter.description) pageData.description = note.summary
      // 正文没有一级标题时，由主题在页面顶部显示 title 和标签
      if (note && !note.hasH1 && pageData.frontmatter.layout !== 'home') pageData.frontmatter.autoTitle = true
    },

    // 分享卡片的 meta 标签
    transformHead({ pageData }) {
      const note = byRel.get(pageData.relativePath)
      if (!note) return
      const image = SITE.url + SITE.base + encodeURI(ogPath(note.route))
      return [
        ['meta', { property: 'og:type', content: note.route === '/' ? 'website' : 'article' }],
        ['meta', { property: 'og:site_name', content: SITE.title }],
        ['meta', { property: 'og:title', content: note.title }],
        ['meta', { property: 'og:description', content: pageData.description }],
        ['meta', { property: 'og:url', content: SITE.url + SITE.base.slice(0, -1) + encodeURI(note.route) }],
        ['meta', { property: 'og:image', content: image }],
        ['meta', { property: 'og:image:width', content: '1200' }],
        ['meta', { property: 'og:image:height', content: '630' }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:image', content: image }],
      ]
    },

    // 构建结束后生成每个页面的分享图
    async buildEnd(siteConfig) {
      let count = 0
      for (const rel of siteConfig.pages) {
        const note = byRel.get(rel)
        if (!note) continue
        const out = path.join(siteConfig.outDir, ogPath(note.route))
        fs.mkdirSync(path.dirname(out), { recursive: true })
        fs.writeFileSync(
          out,
          renderOgImage({
            siteTitle: SITE.title,
            section: sectionOf(note),
            title: note.title,
            summary: note.summary,
            tags: note.tags,
          }),
        )
        count++
      }
      console.log(`✓ 生成了 ${count} 张分享图`)
    },

    vite: {
      build: { chunkSizeWarningLimit: 3000 }, // 流程图库 mermaid 本身就很大，不用提示
      optimizeDeps: { include: ['mermaid'] }, // 预打包 mermaid，否则本地预览会白屏
      plugins: [
        {
          // 新建、删除笔记，或修改标题 / draft / order 后，自动刷新侧边栏
          name: 'reload-sidebar-on-note-change',
          configureServer(server) {
            const configFile = fileURLToPath(import.meta.url)
            const signature = (file: string) => {
              try {
                const { data } = matter(fs.readFileSync(file, 'utf8'))
                return JSON.stringify([data.title, data.draft, data.order])
              } catch {
                return ''
              }
            }
            const seen = new Map(
              allNotes.map((n) => {
                const f = path.join(SRC_DIR, n.rel)
                return [f, signature(f)]
              }),
            )
            const isNote = (f: string) => {
              const rel = path.relative(SRC_DIR, f)
              return f.endsWith('.md') && !rel.startsWith('..') && !IGNORED_DIRS.includes(rel.split(path.sep)[0])
            }
            // 碰一下配置文件，VitePress 会自动重新加载配置
            const reload = () => {
              const now = new Date()
              fs.utimesSync(configFile, now, now)
            }
            server.watcher.on('add', (f) => isNote(f) && reload())
            server.watcher.on('unlink', (f) => isNote(f) && reload())
            server.watcher.on('change', (f) => {
              if (!isNote(f)) return
              const sig = signature(f)
              if (seen.get(f) !== sig) {
                seen.set(f, sig)
                reload()
              }
            })
          },
        },
      ],
    },
  }),
)
