---
title: AI 编程
description: 用 AI 理解代码、规划开发、实现与验证
order: 3
---

# AI 编程

这里记录怎样用 AI 辅助开发，从理解需求到修改代码，再到检查结果。

## Claude Code Best Practice

[Claude Code Best Practice](https://github.com/shanraisshan/claude-code-best-practice) 是一份社区学习资料。比如，要让 Claude 查天气并画成卡片，谁去查，查询方法写在哪里，没查到数据怎么办？仓库用这一个任务展示了几个功能如何配合。

打开 **[[AI 编程/Claude Code Best Practice/README|Claude Code Best Practice 中文笔记]]**，可以按原仓库的 10 个学习目录查找内容，也可以从下面的问题开始。

## 按问题找笔记

- 第一次使用 Claude Code，从哪里开始？　[[AI 编程/Claude Code Best Practice/tutorial/day0/安装与登录|安装与登录]] · [[AI 编程/Claude Code Best Practice/tutorial/day1/第一次使用 Claude Code|第一次使用 Claude Code]]
- 命令、技能和智能体怎么分工？　[[AI 编程/Claude Code Best Practice/reports/Agent、Command 与 Skill 的区别|同一个报时任务的三种实现]]
- 查询失败后，为什么不能直接生成天气卡片？　[[AI 编程/Claude Code Best Practice/orchestration-workflow/Command → Agent → Skill|Command → Agent → Skill]]
- 怎样把一项需求拆成能验收的步骤？　[[AI 编程/Claude Code Best Practice/development-workflows/rpi/调研、规划与实现|调研、规划与实现]] · [[AI 编程/Claude Code Best Practice/development-workflows/cross-model-workflow/Claude Code 与 Codex 协作|Claude Code 与 Codex 协作]]
- 对话太长了，应该回退还是压缩？　[[AI 编程/Claude Code Best Practice/tips/Thariq 谈会话管理的 5 种选择|Thariq 谈会话管理的 5 种选择]]
- 想看项目源码背后的机制？　[[AI 编程/Claude Code Best Practice/README#专题研究 · reports|专题研究]]
- Superpowers 和 Spec Kit 在哪一步有用？　[[AI 编程/Claude Code Best Practice/README#开源项目对比|开源项目对比]]

## 和 Agent 的区别

**Agent** 关注智能体本身的原理，像 [[ReAct]] 里如何根据观察决定下一步。**AI 编程** 关注怎样用这些能力完成软件开发，像怎样委派代码审查、收集测试结果。
