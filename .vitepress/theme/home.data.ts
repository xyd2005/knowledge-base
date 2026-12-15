// 首页数据：构建时统计每个分类的笔记数、最近更新的笔记。
// 分类 = content/ 下带 index.md 的一级文件夹；index.md 里写 home: false 可以不在首页显示。
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { scanNotes, SRC_DIR } from '../lib/notes'

export interface HomeSection {
  title: string
  route: string
  description: string
  count: number
}
export interface HomeNote {
  title: string
  route: string
  section: string
  date: string
}
export interface HomeData {
  sections: HomeSection[]
  recent: HomeNote[]
  total: number
  updated: string
}

declare const data: HomeData
export { data }

const fmt = (d: unknown) => {
  const date = d instanceof Date ? d : d ? new Date(String(d)) : null
  return date && !isNaN(+date) ? date.toISOString().slice(0, 10).replaceAll('-', '.') : ''
}

export default {
  watch: ['../../content/**/*.md'],
  load(): HomeData {
    const notes = scanNotes().filter((n) => !n.draft && n.route !== '/')
    const articles = notes.filter((n) => !n.rel.endsWith('index.md'))
    const top = (rel: string) => rel.split('/')[0]
    const fm = (rel: string) => matter(fs.readFileSync(path.join(SRC_DIR, rel), 'utf8')).data

    const sections = notes
      .filter((n) => /^[^/]+\/index\.md$/.test(n.rel) && fm(n.rel).home !== false)
      .sort((a, b) => a.order - b.order)
      .map((n) => ({
        title: n.title,
        route: n.route,
        description: n.summary,
        count: articles.filter((a) => top(a.rel) === top(n.rel)).length,
      }))

    const titleOf = (dir: string) => notes.find((n) => n.rel === `${dir}/index.md`)?.title ?? dir
    const recent = articles
      .map((a) => ({ a, date: fmt(fm(a.rel).date) }))
      .sort((x, y) => y.date.localeCompare(x.date))
      .slice(0, 4)
      .map(({ a, date }) => ({ title: a.title, route: a.route, section: titleOf(top(a.rel)), date }))

    return { sections, recent, total: articles.length, updated: recent[0]?.date ?? '' }
  },
}
