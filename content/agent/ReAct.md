---
title: ReAct：推理 + 行动
tags:
  - Agent
  - 概念
date: 2026-12-15
review:
  - 2026-12-15
---

> [!abstract] 一句话
> 让大模型交替输出"思考（Thought）→ 行动（Action）→ 观察（Observation）"，用工具获取外部信息，再根据结果继续推理，直到得出答案。

## 为什么需要它

- **只推理（Chain-of-Thought）**：模型只能用自己记住的知识，容易一本正经地编造事实
- **只行动（直接调工具）**：没有中间思考，不知道下一步该查什么，也难以纠错

ReAct 把两者结合：思考决定下一步调用什么工具，工具返回的真实结果再修正思考。

## 核心机制

```mermaid
flowchart LR
  Q[用户问题] --> T[Thought 思考]
  T --> A[Action 调用工具]
  A --> O[Observation 工具结果]
  O --> T
  T -->|足够回答| F[Final Answer]
```

一个循环示例：

```text
Question: 埃菲尔铁塔所在城市现在的人口是多少？
Thought: 我需要先确认铁塔在哪个城市。
Action: search("埃菲尔铁塔 位置")
Observation: 位于法国巴黎。
Thought: 接下来查巴黎的人口。
Action: search("巴黎 人口")
Observation: ...
Thought: 信息足够了。
Final Answer: ...
```

## 和相似方案的对比

| 方案 | 优点 | 缺点 | 适用场景 |
| ---- | ---- | ---- | -------- |
| CoT | 简单，不需要工具 | 会幻觉，不能获取新信息 | 纯推理题 |
| ReAct | 能查真实信息，过程可解释 | 步骤多、慢、费 token | 需要检索或工具的任务 |
| Plan-and-Execute | 先整体规划，再执行，结构清晰 | 计划一旦定下，较难中途调整 | 步骤明确的长任务 |

## 最小 Demo

核心就是一个循环，伪代码如下：

```python
def react(question, llm, tools, max_steps=8):
    history = f"Question: {question}\n"
    for _ in range(max_steps):
        out = llm(history)              # 模型输出 Thought + Action 或 Final Answer
        history += out
        if "Final Answer:" in out:
            return out.split("Final Answer:")[-1].strip()
        name, arg = parse_action(out)   # 解析出工具名和参数
        obs = tools[name](arg)
        history += f"\nObservation: {obs}\n"
    return "超过最大步数"
```

现代做法通常不用解析文本，而是直接使用模型 API 原生的 **tool use / function calling**，但"思考 → 调用 → 观察"的循环本质不变。

## 坑 / 局限

- 一定要设**最大步数**，否则可能死循环
- 工具返回内容太长会撑爆上下文，需要截断或做摘要
- 早期一步走错会一路错下去，需要加入反思（如 Reflexion）或重试机制

## 相关

- 原始论文：Yao et al., *ReAct: Synergizing Reasoning and Acting in Language Models*, 2022（arXiv:2210.03629）

## 自测题

> [!question]- ReAct 的三个核心元素是什么？各自的作用？
> Thought：决定下一步做什么；Action：调用外部工具；Observation：工具返回的真实结果，作为下一轮思考的依据。

> [!question]- 和 CoT 相比，ReAct 解决了什么问题？
> CoT 只能依赖模型内部知识，容易幻觉；ReAct 通过工具获取外部真实信息，并且能根据结果修正推理。

> [!question]- 能用三句话给面试官讲清楚吗？
> ReAct 让模型交替进行思考和工具调用。每次调用的结果会回填到上下文里，指导下一步思考，直到能给出答案。它减少了幻觉、让过程可解释，代价是步骤多、延迟和成本更高。
