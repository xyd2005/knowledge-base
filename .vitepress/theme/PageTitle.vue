<script setup lang="ts">
import { useData } from 'vitepress'
const { frontmatter } = useData()
</script>

<template>
  <header v-if="frontmatter.autoTitle" class="page-title vp-doc">
    <h1>{{ frontmatter.title }}</h1>
    <div v-if="frontmatter.tags?.length" class="tags">
      <span v-for="tag in frontmatter.tags" :key="tag" class="tag">#{{ tag }}</span>
    </div>
  </header>
</template>

<style scoped>
.page-title {
  margin-bottom: 28px;
}
.page-title h1 {
  margin: 0;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.tag {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 13px;
  line-height: 22px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
</style>
