// 扫描 content/ 下的所有笔记：读取标题、摘要、草稿状态，生成路由。
// 侧边栏、双链、分享图都依赖这里的结果。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

export const SRC_DIR = fileURLToPath(new URL('../../content', import.meta.url))

// 这些文件夹不会被发布
export const IGNORED_DIRS = ['templates', 'private', 'public', 'copilot']

export interface Note {
  /** 相对 content/ 的路径，例如 算法/图论/Dijkstra.md */
  rel: string
  /** 网站路由，例如 /algorithms/graph/Dijkstra，文件夹首页为 /algorithms/ */
  route: string
  title: string
  summary: string
  draft: boolean
  order: number
  tags: string[]
  /** 正文里是否已经写了一级标题；没写的话页面顶部自动显示 title */
  hasH1: boolean
}

// Obsidian 使用中文目录，网站继续沿用原有网址。先匹配子目录。
const publishedPrefixes = [
  ['算法/图论/', 'algorithms/graph/'],
  ['算法/动态规划/', 'algorithms/dp/'],
  ['算法/', 'algorithms/'],
  ['项目/', 'projects/'],
  ['AI 编程/', 'ai-coding/'],
] as const

export function toPublishedPath(rel: string): string {
  for (const [folder, slug] of publishedPrefixes) {
    if (rel.startsWith(folder)) return slug + rel.slice(folder.length)
  }
  return rel
}

export function toRoute(rel: string): string {
  const noExt = toPublishedPath(rel).replace(/\.md$/, '')
  if (noExt === 'index') return '/'
  if (noExt.endsWith('/index')) return '/' + noExt.slice(0, -'index'.length)
  return '/' + noExt
}

/** 取出 "> [!abstract]" 里的一句话；没有的话取第一段正文 */
function extractSummary(content: string): string {
  const lines = content.split('\n')
  const i = lines.findIndex((l) => /^>\s*\[!(abstract|summary|tldr)\]/i.test(l))
  let text = ''
  if (i >= 0) {
    const body: string[] = []
    for (const l of lines.slice(i + 1)) {
      if (!l.startsWith('>')) break
      body.push(l.replace(/^>\s?/, ''))
    }
    text = body.join(' ')
  } else {
    text =
      lines.find((l) => l.trim() && !/^(#|>|```|\||-|\d+\.|!\[|<)/.test(l.trim())) ?? ''
  }
  return text
    .replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, '$2')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`$]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140)
}

export function scanNotes(): Note[] {
  const notes: Note[] = []
  const walk = (dir: string) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith('.')) continue
      const abs = path.join(dir, ent.name)
      const rel = path.relative(SRC_DIR, abs).split(path.sep).join('/')
      if (ent.isDirectory()) {
        if (!IGNORED_DIRS.includes(rel)) walk(abs)
        continue
      }
      if (!ent.name.endsWith('.md')) continue
      const { data, content } = matter(fs.readFileSync(abs, 'utf8'))
      // 先去掉代码块，避免把 Python 注释 "# xxx" 当成标题
      const h1 = content.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').match(/^#\s+(.+)$/m)?.[1]
      notes.push({
        rel,
        route: toRoute(rel),
        title: String(data.title ?? h1 ?? ent.name.replace(/\.md$/, '')),
        summary: String(data.description ?? extractSummary(content)),
        draft: data.draft === true,
        order: typeof data.order === 'number' ? data.order : 999,
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        hasH1: Boolean(h1),
      })
    }
  }
  walk(SRC_DIR)
  return notes
}
