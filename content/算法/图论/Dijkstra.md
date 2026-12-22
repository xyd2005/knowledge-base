---
title: Dijkstra 最短路径
tags:
  - 算法
  - 图论
  - 贪心
date: 2026-12-15
review:
  - 2026-12-15
---

> [!abstract] 一句话
> 单源最短路（边权非负）：每次从未确定的点里取出距离最小的那个，它的最短距离就此确定，再用它去松弛邻居。

## 直觉 / 类比

想象从源点倒一桶水，水沿着管道（边）向外流，管道越长流得越久。**最先被水淹到的点，一定是离源点最近的**，之后不会再有更短的路到达它。前提是管道长度不能是负数，否则"后到的水反而更早"，逻辑就崩了。

## 核心步骤

1. `dist[s] = 0`，其余点为 `∞`；把 `(0, s)` 放进小根堆
2. 弹出堆顶 `(d, u)`；如果 `u` 已经确定过，跳过（堆里可能有旧记录）
3. 标记 `u` 已确定；对每条边 `(u, v, w)`，若 `d + w < dist[v]`，更新 `dist[v]` 并把 `(dist[v], v)` 入堆
4. 重复直到堆空

## 代码

```python
import heapq

def dijkstra(n, graph, s):
    """graph[u] = [(v, w), ...]，返回从 s 到各点的最短距离"""
    dist = [float("inf")] * n
    dist[s] = 0
    pq = [(0, s)]
    done = [False] * n
    while pq:
        d, u = heapq.heappop(pq)
        if done[u]:
            continue
        done[u] = True
        for v, w in graph[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist
```

## 复杂度

- 时间：$O((V + E)\log V)$（二叉堆）
- 空间：$O(V + E)$

## 坑 / 易错点

- **不能有负权边**：有负权用 Bellman-Ford（$O(VE)$）或 SPFA
- 堆里会有同一个点的多条旧记录，必须用 `done` 或 `d > dist[u]` 跳过
- 无穷大用 `float("inf")`；在 C++ 里用 `INT_MAX` 时，`d + w` 可能溢出
- 只求一个终点时，弹出终点就可以提前结束

## 和其他知识的联系

- [[BFS]]：边权全为 1 时，Dijkstra 退化为 BFS（队列就是天然有序的堆）
- A*：Dijkstra 加上启发函数 $h(v)$，按 $dist + h$ 排序
- Prim 最小生成树：代码结构几乎一样，区别是按"到树的距离"而不是"到源点的距离"排序

## 自测题

> [!question]- 为什么负权边会让 Dijkstra 出错？举个反例
> 三个点 A、B、C：A→B 权 2，A→C 权 3，C→B 权 -2。
> Dijkstra 先确定 B（距离 2），但真正最短路是 A→C→B = 1。B 已经被"锁定"，不会再更新。

> [!question]- 为什么要用堆？不用堆复杂度是多少？
> 每轮都要找距离最小的未确定点。用数组线性扫描是 $O(V)$，共 $V$ 轮，总计 $O(V^2)$，稠密图上反而可能更快；用堆是 $O(\log V)$ 一次。

> [!question]- 不看资料，能把代码完整写出来吗？
> 写完后对照上面的代码，重点检查"跳过已确定点"那一行。
