// 按文件夹结构自动生成侧边栏和顶部导航，新建笔记不用手动登记。
// 排序：frontmatter 里的 order（越小越靠前），其次按标题。
import type { DefaultTheme } from 'vitepress'
import type { Note } from './notes'

interface Dir {
  name: string
  index?: Note
  dirs: Map<string, Dir>
  files: Note[]
}

const byOrder = (a: { order: number; title: string }, b: { order: number; title: string }) =>
  a.order - b.order || a.title.localeCompare(b.title, 'zh-CN')

function buildTree(notes: Note[]): Dir {
  const root: Dir = { name: '', dirs: new Map(), files: [] }
  for (const n of notes) {
    const parts = n.rel.split('/')
    const file = parts.pop()!
    let dir = root
    for (const p of parts) {
      if (!dir.dirs.has(p)) dir.dirs.set(p, { name: p, dirs: new Map(), files: [] })
      dir = dir.dirs.get(p)!
    }
    if (file === 'index.md') dir.index = n
    else dir.files.push(n)
  }
  return root
}

const dirMeta = (d: Dir) => ({ order: d.index?.order ?? 999, title: d.index?.title ?? d.name })

function toItems(dir: Dir, depth: number): DefaultTheme.SidebarItem[] {
  const dirs = [...dir.dirs.values()].sort((a, b) => byOrder(dirMeta(a), dirMeta(b)))
  return [
    ...dirs.map((d) => {
      const items = toItems(d, depth + 1)
      return {
        text: dirMeta(d).title,
        link: d.index?.route,
        // 默认收起；当前页面所在的章节会自动展开
        collapsed: items.length ? true : undefined,
        // 一级分类即使还没有笔记也保持为分组，字号才和其他一级分类一致
        items: items.length || depth === 0 ? items : undefined,
      }
    }),
    ...[...dir.files].sort(byOrder).map((f) => ({ text: f.title, link: f.route })),
  ]
}

export function buildSidebar(notes: Note[]): DefaultTheme.SidebarItem[] {
  return toItems(buildTree(notes), 0)
}

export function buildNav(notes: Note[]): DefaultTheme.NavItem[] {
  const root = buildTree(notes)
  return [...root.dirs.values()]
    .filter((d) => d.index)
    .sort((a, b) => byOrder(dirMeta(a), dirMeta(b)))
    .map((d) => ({ text: d.index!.title, link: d.index!.route, activeMatch: `^${d.index!.route}` }))
}
