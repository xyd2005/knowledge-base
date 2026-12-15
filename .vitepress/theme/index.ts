import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
// 霞鹜文楷（屏幕阅读版），全站统一使用；按需加载，只下载页面上用到的字
import 'lxgw-wenkai-screen-webfont/lxgwwenkaigbscreen.css'
// 代码字体
import '@fontsource-variable/jetbrains-mono'
import './custom.css'
import PageTitle from './PageTitle.vue'
import Home from './Home.vue'

export default {
  extends: DefaultTheme,
  // 在正文上方显示 frontmatter 里的 title 和标签
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(PageTitle) }),
  enhanceApp({ app }) {
    app.component('Home', Home)
  },
} satisfies Theme
