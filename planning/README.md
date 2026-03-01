# Immich 功能规划

基于 Immich 官方 fork，面向**创作者/大批量照片管理者**的增强功能。目标用户：摄影师、PT 下载者、多设备重度照片用户。

## 核心定位

Immich 官方定位是普通用户的 Google Photos 替代品，对专业创作者的挑片、分类、大批量处理需求支持有限。
本 fork 的差异化方向：**AI 辅助的大批量照片高效处理工作流**。

> 参考先例：Nextcloud 从 ownCloud fork 后，在社区侧完全超越原项目。两者解决相同问题，但面向不同用户群体。

---

## 模块概览

| 模块 | 文件 | 状态 | 优先级 |
|------|------|------|--------|
| AI 照片评分 | [ai-photo-scoring.md](./ai-photo-scoring.md) | 规划中 | P0 |
| Culling 挑片模式 | [culling-mode.md](./culling-mode.md) | 规划中 | P0 |
| 重复照片检测增强 | [duplicate-detection.md](./duplicate-detection.md) | 规划中 | P1 |
| 未处理照片工作队列 | [work-queue.md](./work-queue.md) | 规划中 | P1 |

---

## Immich 现有能力边界（已确认）

**已有、可直接复用：**
- 键盘 `1-5` 快速评分，写入 EXIF rating 字段（默认关闭，需在设置开启）
- SHA1 checksum 精确去重，上传时即拦截完全相同文件
- CLIP 向量相似度检测（Utilities 页面的重复照片功能）
- BullMQ 异步队列基础设施（可直接加新 Job）
- 完整数据库迁移机制

**确认不存在、需新建：**
- 浏览次数 / 最近查看时间
- AI 质量评分字段
- pHash 感知哈希（精确去重和语义相似之间的中间层）
- 挑片工作流 UI
- 导入后"待处理"状态

---

## Immich 上游限制

**功能冻结区域（PR 不被接受）：**
- Sharing / Asset ownership
- (External) Libraries

**其他所有方向开放。** 但上游明确不接受 LLM 生成的 PR，且对 PR 质量要求较高。
本 fork 以自用为主，不强求上游合并。

---

## Fork 维护策略

- 所有新增功能尽量**新建文件**，避免修改 Immich 原有文件
- 定期 `git fetch upstream && git rebase upstream/main`
- 新增数据库字段使用独立迁移文件，不修改上游迁移
- Mobile Sync API 暂不同步新字段（先做 Web，移动端展示后续考虑）

---

## 整体开发路径

```
第一阶段（基础）
├── AI 评分字段 + 后台 Job
├── 按评分筛选 / 排序（Web 过滤器）
└── 未处理照片队列（导入即入队）

第二阶段（核心体验）
├── Culling 挑片模式（按分数分组批量处理）
└── pHash 重复检测增强

第三阶段（完善）
├── 美学评分模型集成（NIMA 等）
├── 评分统计概览
└── 移动端同步新字段
```
