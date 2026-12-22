import path from 'node:path'
import type MarkdownIt from 'markdown-it'
import { SRC_DIR, type Note } from './notes'

/** 在生成锚点前加入标题，让正文和 VitePress 的本地搜索使用同一份内容。 */
export function noteHeadings(md: MarkdownIt, notes: ReadonlyMap<string, Note>) {
  md.core.ruler.before('anchor', 'note-headings', (state) => {
    const { env, tokens, Token } = state
    // 页面渲染时 path 可能已重写，搜索索引则直接传入源文件路径。
    const file = env.realPath ?? env.path
    if (state.inlineMode || !file) return
    const note = notes.get(path.relative(SRC_DIR, file).split(path.sep).join('/'))
    if (!note || note.route === '/' || env.frontmatter?.layout === 'home') return

    // 合并开头的同名标题，保留作者写的其他标题作为章节。
    if (tokens[0]?.tag === 'h1' && tokens[1]?.content.trim() === note.title) {
      tokens.splice(0, 3)
    }
    for (const token of tokens) {
      if (token.tag === 'h1') token.tag = 'h2'
    }

    // 文件名是纯文本，不能把其中的星号、下划线等当成 Markdown。
    const open = new Token('heading_open', 'h1', 1)
    const inline = new Token('inline', '', 0)
    const text = new Token('text', '', 0)
    const close = new Token('heading_close', 'h1', -1)
    open.block = close.block = true
    open.attrSet('v-pre', '')
    inline.content = text.content = note.title
    inline.children = [text]
    inline.level = 1
    tokens.unshift(open, inline, close)
    if (Array.isArray(env.frontmatter?.tags) && env.frontmatter.tags.length) {
      const tags = new Token('html_block', '', 0)
      tags.content = '<NoteTags />\n'
      tokens.splice(3, 0, tags)
    }
  })
}
