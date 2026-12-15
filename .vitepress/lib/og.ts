// 构建时给每个页面生成一张 1200×630 的分享图（发到微信、Twitter 等时显示的预览卡片）。
// 中文字体：本地用系统自带的苹方/冬青黑体，GitHub 上构建时会安装 Noto Sans CJK。
import { Resvg } from '@resvg/resvg-js'

const W = 1200
const H = 630
const PAD = 80
const FONT = `'Noto Sans CJK SC', 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Heiti SC', 'Microsoft YaHei', sans-serif`

const escapeXml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

/** 估算宽度（以字号为单位）：中文 1，英文字母约 0.55 */
const charWidth = (ch: string) =>
  /[⺀-鿿가-힯＀-￯　-〿]/.test(ch) ? 1 : ch === ' ' ? 0.3 : 0.58

/** 按宽度折行；英文单词尽量不拆开；超过 maxLines 用省略号结尾 */
function wrap(text: string, fontSize: number, maxWidth: number, maxLines: number): string[] {
  const tokens = text.match(/[A-Za-z0-9_.+\-/#]+|\s+|./gu) ?? []
  const limit = maxWidth / fontSize
  const lines: string[] = []
  let line = ''
  let width = 0
  for (const t of tokens) {
    const w = [...t].reduce((s, c) => s + charWidth(c), 0)
    if (width + w > limit && line) {
      lines.push(line.trimEnd())
      line = ''
      width = 0
      if (/^\s+$/.test(t)) continue
    }
    line += t
    width += w
  }
  if (line.trim()) lines.push(line.trimEnd())
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = kept[maxLines - 1].replace(/.{0,2}$/u, '') + '…'
    return kept
  }
  return lines
}

export interface OgInput {
  siteTitle: string
  section: string
  title: string
  summary: string
  tags: string[]
}

export function renderOgImage({ siteTitle, section, title, summary, tags }: OgInput): Buffer {
  const titleSize = 64
  const titleLines = wrap(title, titleSize, W - PAD * 2, 2)
  const summarySize = 30
  const summaryTop = 210 + titleLines.length * titleSize * 1.25 + 24
  const summaryLines = wrap(summary, summarySize, W - PAD * 2, 3)
  const tagText = tags.slice(0, 4).map((t) => '#' + t).join('   ')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1b1b1f"/>
      <stop offset="1" stop-color="#25233a"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5672cd"/>
      <stop offset="1" stop-color="#a879e6"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="${W - 60}" cy="70" r="220" fill="#5672cd" opacity="0.12"/>
  <rect x="${PAD}" y="${PAD}" width="64" height="8" rx="4" fill="url(#accent)"/>
  <g font-family="${FONT}" xml:space="preserve">
    <text x="${PAD}" y="${PAD + 56}" font-size="28" fill="#a1a1aa">${escapeXml(siteTitle)}${section ? '  ·  ' + escapeXml(section) : ''}</text>
    ${titleLines
      .map((l, i) => `<text x="${PAD}" y="${210 + i * titleSize * 1.25 + titleSize * 0.8}" font-size="${titleSize}" font-weight="700" fill="#ffffff">${escapeXml(l)}</text>`)
      .join('\n    ')}
    ${summaryLines
      .map((l, i) => `<text x="${PAD}" y="${summaryTop + i * summarySize * 1.6 + summarySize}" font-size="${summarySize}" fill="#d4d4d8">${escapeXml(l)}</text>`)
      .join('\n    ')}
    <text x="${PAD}" y="${H - PAD + 8}" font-size="26" fill="#8ea2e8">${escapeXml(tagText)}</text>
  </g>
</svg>`

  return new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    font: { loadSystemFonts: true, defaultFontFamily: 'Noto Sans CJK SC' },
  })
    .render()
    .asPng()
}
