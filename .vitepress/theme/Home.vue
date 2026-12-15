<script setup lang="ts">
import { withBase } from 'vitepress'
import { data } from './home.data'

const pad = (n: number) => String(n).padStart(2, '0')
</script>

<template>
  <div class="kb">
    <header class="kb-hero">
      <p class="kb-eyebrow">Knowledge Base</p>
      <h1 class="kb-title">知识库</h1>
      <p class="kb-meta">
        <span>{{ data.total }} 篇笔记</span>
        <i />
        <span>{{ data.sections.length }} 个分类</span>
        <template v-if="data.updated">
          <i />
          <span>更新于 {{ data.updated }}</span>
        </template>
      </p>
    </header>

    <nav class="kb-index">
      <a
        v-for="(s, i) in data.sections"
        :key="s.route"
        class="kb-row"
        :href="withBase(s.route)"
        :style="{ '--d': `${0.08 * i + 0.15}s` }"
      >
        <span class="kb-num">{{ pad(i + 1) }}</span>
        <span class="kb-name">{{ s.title }}</span>
        <span class="kb-desc">{{ s.description }}</span>
        <span class="kb-count">{{ pad(s.count) }}</span>
        <span class="kb-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </a>
    </nav>

    <section v-if="data.recent.length" class="kb-recent">
      <h2 class="kb-label">最近更新</h2>
      <a v-for="n in data.recent" :key="n.route" class="kb-note" :href="withBase(n.route)">
        <span class="kb-date">{{ n.date }}</span>
        <span class="kb-note-title">{{ n.title }}</span>
        <span class="kb-note-section">{{ n.section }}</span>
      </a>
    </section>
  </div>
</template>

<style scoped>
.kb {
  --kb-font: var(--vp-font-family-base); /* 和正文一致：霞鹜文楷 */
  position: relative;
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 32px 120px;
  font-family: var(--kb-font);
}

/* ---------- 标题区 ---------- */
.kb-hero {
  padding: 136px 0 88px;
  animation: rise 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.kb-eyebrow {
  margin: 0;
  font-family: var(--kb-font);
  font-size: 12px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}
.kb-title {
  margin: 20px 0 0;
  font-family: var(--kb-font);
  font-weight: 600;
  font-size: clamp(72px, 12vw, 136px);
  line-height: 1;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-1);
}
.kb-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin: 36px 0 0;
  font-family: var(--kb-font);
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.kb-meta i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--vp-c-text-3);
}

/* ---------- 分类目录 ---------- */
.kb-index {
  border-top: 1px solid var(--vp-c-divider);
}
.kb-row {
  position: relative;
  display: grid;
  grid-template-columns: 64px 220px 1fr 56px 28px;
  align-items: baseline;
  padding: 30px 8px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: inherit;
  text-decoration: none;
  animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d) both;
}
.kb-row::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--vp-c-default-soft), transparent 80%);
  opacity: 0;
  transition: opacity 0.35s;
}
.kb-row > * {
  position: relative;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), color 0.35s;
}
.kb-num,
.kb-count {
  font-family: var(--kb-font);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.kb-count {
  text-align: right;
}
.kb-name {
  font-family: var(--kb-font);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-1);
}
.kb-desc {
  font-size: 14px;
  color: var(--vp-c-text-2);
}
.kb-arrow {
  justify-self: end;
  align-self: center;
  color: var(--vp-c-text-3);
}
.kb-arrow svg {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.kb-row:hover::before {
  opacity: 1;
}
.kb-row:hover .kb-name,
.kb-row:hover .kb-desc {
  transform: translateX(8px);
}
.kb-row:hover .kb-arrow {
  color: var(--vp-c-text-1);
  transform: translateX(4px);
}

/* ---------- 最近更新 ---------- */
.kb-recent {
  margin-top: 96px;
  animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) 0.5s both;
}
.kb-label {
  margin: 0 0 20px;
  padding: 0;
  border: 0;
  font-family: var(--kb-font);
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.28em;
  color: var(--vp-c-text-3);
}
.kb-note {
  display: grid;
  grid-template-columns: 120px 1fr auto;
  gap: 16px;
  align-items: baseline;
  padding: 14px 0;
  color: inherit;
  text-decoration: none;
  border-top: 1px dashed var(--vp-c-divider);
}
.kb-date {
  font-family: var(--kb-font);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.kb-note-title {
  font-size: 15px;
  color: var(--vp-c-text-1);
  transition: color 0.25s;
}
.kb-note-section {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
.kb-note:hover .kb-note-title {
  color: var(--vp-c-brand-1);
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .kb-hero,
  .kb-row,
  .kb-recent {
    animation: none;
  }
}

/* ---------- 手机 ---------- */
@media (max-width: 768px) {
  .kb {
    padding: 0 20px 80px;
  }
  .kb-hero {
    padding: 88px 0 56px;
  }
  .kb-row {
    grid-template-columns: 40px 1fr 28px;
    grid-template-areas: 'num name arrow' '. desc .';
    row-gap: 6px;
    padding: 22px 0;
  }
  .kb-num {
    grid-area: num;
  }
  .kb-name {
    grid-area: name;
    font-size: 22px;
  }
  .kb-desc {
    grid-area: desc;
  }
  .kb-arrow {
    grid-area: arrow;
  }
  .kb-count {
    display: none;
  }
  .kb-note {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  .kb-note-section {
    display: none;
  }
}
</style>
