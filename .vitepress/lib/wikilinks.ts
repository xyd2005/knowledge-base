// 让网站认识 Obsidian 的双链写法：
//   [[Dijkstra]]            → 链接到 Dijkstra 笔记（按文件名查找，不用写路径）
//   [[Dijkstra|最短路]]      → 显示成"最短路"
//   [[Dijkstra#复杂度]]      → 链接到某个标题
//   ![[图片.png]]            → 显示 content/public/attachments/ 里的图片
// 链接到草稿或还不存在的笔记时，只显示成灰色文字，不会报错。
import type MarkdownIt from 'markdown-it'
import type { Note } from './notes'

const IMAGE_EXT = /\.(png|jpe?g|gif|svg|webp|avif)$/i

// 与 VitePress 默认的标题锚点规则一致
export function slugify(str: string): string {
  return str
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export function wikilinks(md: MarkdownIt, notes: Note[]) {
  const published = notes.filter((n) => !n.draft)
  const byPath = new Map<string, Note>()
  const byName = new Map<string, Note>()
  // 路径短的优先，和 Obsidian 的"最短路径"规则一致
  for (const n of [...published].sort((a, b) => a.rel.length - b.rel.length)) {
    const key = n.rel.replace(/\.md$/, '').toLowerCase()
    byPath.set(key, n)
    const name = key.split('/').pop()!
    if (!byName.has(name)) byName.set(name, n)
  }
  const resolve = (target: string) => {
    const key = target.trim().replace(/\.md$/i, '').replace(/^\/+/, '').toLowerCase()
    return byPath.get(key) ?? byPath.get(key + '/index') ?? byName.get(key)
  }

  md.inline.ruler.before('link', 'wikilink', (state, silent) => {
    const src = state.src
    let start = state.pos
    const embed = src.charCodeAt(start) === 0x21 /* ! */
    if (embed) start++
    if (!src.startsWith('[[', start)) return false
    const end = src.indexOf(']]', start + 2)
    if (end < 0) return false
    const inner = src.slice(start + 2, end)
    if (!inner.trim() || inner.includes('\n')) return false

    if (!silent) {
      const [targetPart, alias] = inner.split('|')
      const [target, heading] = targetPart.split('#')
      const label = (alias ?? targetPart).trim()

      if (embed && IMAGE_EXT.test(target.trim())) {
        const img = state.push('image', 'img', 0)
        img.attrs = [['src', '/attachments/' + encodeURI(target.trim())], ['alt', '']]
        img.children = []
        img.content = ''
      } else {
        const note = target.trim() ? resolve(target) : undefined
        const href = target.trim()
          ? note && note.route + (heading ? '#' + slugify(heading) : '')
          : heading && '#' + slugify(heading)
        if (href) {
          const open = state.push('link_open', 'a', 1)
          open.attrs = [['href', href], ['class', 'wikilink']]
          state.push('text', '', 0).content = label
          state.push('link_close', 'a', -1)
        } else {
          const span = state.push('html_inline', '', 0)
          span.content = `<span class="wikilink-missing" title="这篇笔记还没写或还是草稿">${escapeHtml(label)}</span>`
        }
      }
    }
    state.pos = end + 2
    return true
  })
}
