---
title: 好用的 Skills
description: 按开发阶段查找 14 个 AI 编程 Skill，从澄清需求、拆分任务到测试、交接和复盘。
tags:
  - AI编程
  - Skills
---

[[#需求设计|需求设计]] · [[#计划实施|计划实施]] · [[#复盘与审核|复盘与审核]]

## 需求设计

### 先把需求说清楚

| 我现在的情况 | 用哪个 Skill |
| --- | --- |
| 我能说清楚，想确认 AI 听懂了 | [`/in-your-own-words`](https://github.com/cursor/plugins/blob/main/pstack/skills/in-your-own-words/SKILL.md) 让 AI 用自己的话复述我的目标和要解决的问题。我先纠正理解偏差，再让它动手。 |
| 我只有一个模糊的想法 | [`/grill-me`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) 让 AI 分轮追问，逐步确定谁会用、怎么用、哪些情况要处理。 |
| 我能描述现象，但叫不出专业名称 | [`/reframe`](https://github.com/cursor/plugins/blob/main/pstack/skills/reframe/SKILL.md) 结合项目提炼 8～12 个关键术语，解释它们对应的具体问题，再用这些词重写需求。 |
| 需求已定，提示词还不够具体 | [`/sharpen`](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md) 补上要参考的材料、可用的方法和验收方式。它只改写提示词，任务留到下一步执行。 |

> [!tip] 提示技巧 · 妄想式提示词
> 设一个大胆的目标，促使 AI 重新考虑算法和数据结构。
>
> “如果要让笔记搜索快 100 倍，你会怎么做？请用同一批笔记和查询词，对比改动前后的耗时，检查结果是否一致。”
>
> 100 倍是探索目标，实际提升多少看测试数据。

### 讨论完，带什么去新会话？

1. **先写规格。** 用 [`/to-spec`](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md) 把长对话整理成技术规格文档（Spec），写清要解决的问题、已定方案、范围和验收标准。讨论里混有很多弃用方案时，开新会话，直接从这份文档开始写代码。
2. **任务太大再拆分。** 用 [`/to-tickets`](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-tickets/SKILL.md) 按垂直切片拆成任务单（Ticket）。每张都要小到能在一次新会话里做完，又能独立演示和验收。标明前置任务，方便用 GitHub Issues 管理。

比如，给笔记库加搜索时，第一张任务单就要让用户能搜到并打开笔记。这样从搜索框到查询逻辑都跑通了，第二张再加筛选。

| 任务单 | 怎么验收 | 前置任务 |
| --- | --- | --- |
| ① 按标题搜索 | 输入“倒排索引”，能找到标题含这个词的笔记，点击后能打开。 | 无 |
| ② 按标签筛选搜索结果 | 在搜索结果中选中“复习”，只显示带该标签的笔记。取消筛选后恢复原结果。 | ① |

## 计划实施

### 怎么证明功能真的能用？

**[`/create-verification-skill`](https://github.com/cursor/plugins/blob/main/pstack/skills/create-verification-skill/SKILL.md) 为项目生成专用的验证 Skill。** 先看 AI 能用哪些工具操作软件，再把操作步骤、验收标准和取证方法写进 Skill，改完代码就能重复验证。比如验证网页版笔记库时，让 AI 用浏览器输入关键词、点开结果，核对笔记标题并保存截图。

**[`/tdd`](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) 用测试驱动开发。** 如果 AI 照着写好的代码补测试，就可能把错误行为也当成预期结果。先用一个测试约定用户应该看到的行为，再按以下顺序开发。

1. **红灯（先让测试失败）**　准备两篇笔记，一篇标题含“倒排索引”，另一篇只有正文含这个词。测试要求按标题搜索时只返回第一篇。运行测试，确认它因功能缺失或行为不符而失败。
2. **绿灯（让测试通过）**　写出能让这个测试通过的最少代码，重新运行测试。
3. **重构**　整理代码，再跑一遍测试，确认搜索结果没变。

### 换会话，还是让 AI 再解释一遍？

- **换个会话或模型接着做**，用 [`/handoff`](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md) 写交接文档。已有 Spec 和任务单就附上路径或链接，重点写清做到哪一步、验证过什么、还卡在哪里，以及下一步做什么。
- **我没跟上 AI 的解释**，用 [`/bro`](https://github.com/cursor/plugins/blob/main/pstack/skills/bro/SKILL.md) 让它少用术语，把上一条回复用大白话再讲一遍。

## 复盘与审核

| 遇到的问题 | 用哪个 Skill |
| --- | --- |
| 这次开发绕了很多弯路 | [`/retro`](https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md) 趁会话还在，找出 AI 反复查文件、试命令或返工的原因，按影响大小列出改进建议。 |
| 同一个错误纠正多次还会出现 | [`/correct`](https://github.com/cursor/plugins/blob/main/pstack/skills/correct/SKILL.md) 找出反复出错的原因，优先从架构上消除错误，再依次考虑类型约束、Lint 和 CI 检查、自动化测试，最后才补文档和规则。 |
| 给 Agent 看的规则越来越长 | [`/no-prose`](https://github.com/cursor/plugins/blob/main/pstack/skills/no-prose/SKILL.md) 审查 `AGENTS.md`、项目规则和 Skill 说明。能自动检查的要求交给代码或测试，删掉过时和重复的说明。 |
| 改一处功能总要动很多模块 | [`/improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md) 找出可以简化的模块接口和依赖关系。选定要改的地方后，回到[[#需求设计]]，明确哪些对外行为必须保留。 |

---

文中的 Skill 名称链接到 [Matt Pocock 的 Skills](https://github.com/mattpocock/skills) 或 [pstack](https://github.com/cursor/plugins/blob/main/pstack/README.md) 中的原始说明。这里沿用 `/名称` 的记法，实际调用方式取决于所用工具及已安装的 Skill。
