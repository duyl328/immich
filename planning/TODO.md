# 开发任务清单

> 状态标记：`[ ]` 待做 · `[~]` 进行中 · `[x]` 完成 · `[-]` 搁置

---

## Phase 1：Culling 模式（手动评分版）

> 目标：不依赖 AI，用现有手动 1-5 评分 + 维度切片，构建核心挑片工作流。
> 可完整交付、独立使用。

### 1.1 后端 — Statistics API

- [ ] `server/src/controllers/culling.controller.ts` — 新建 controller，挂载 `GET /culling/statistics`
- [ ] `server/src/services/culling.service.ts` — 查询各评分段数量 (COUNT + GROUP BY rating)
- [ ] `server/src/dtos/culling-statistics.dto.ts` — 响应 DTO: `{ unrated, byRating: {1,2,3,4,5} }`
- [ ] `server/src/workers/api.ts` — 注册 CullingModule
- [ ] `make open-api` — 重新生成 TypeScript SDK
- [ ] `make sql` — 同步 SQL 快照

### 1.2 前端 — 路由 & 侧边栏

- [ ] `web/src/lib/route.ts` — 新增 `culling()` / `culling.rating()` 路由常量
- [ ] `web/src/lib/components/shared-components/side-bar/user-sidebar.svelte` — 新增 Culling 侧边栏入口（scissors 图标）

### 1.3 前端 — Culling 中控页 `/culling`

- [ ] `web/src/routes/(user)/culling/+page.svelte` — 页面骨架
- [ ] `web/src/lib/components/culling/culling-dimension-card.svelte` — 维度入口卡片组件
- [ ] 中控页内容：
  - [ ] 顶部统计（总量、已评分数、未评分数）
  - [ ] "按评分" 维度卡（链接到 `/culling/rating`，显示未评分数量）
  - [ ] "按文件夹" 维度卡（链接到现有 `/folders`）
  - [ ] "按人脸" 维度卡（链接到现有 `/people`）
  - [ ] "按标签" 维度卡（链接到现有 `/tags`）
  - [ ] "按 EXIF 信号" 维度卡（高 ISO / 慢快门，链接到预设 Search 查询）—— 占位，后续实现

### 1.4 前端 — 按评分分组页 `/culling/rating`

- [ ] `web/src/routes/(user)/culling/rating/[[photos=photos]]/[[assetId=id]]/+page.svelte`
- [ ] `web/src/lib/components/culling/rating-group-section.svelte` — 每个星级区块组件
  - [ ] 标题（★★★★★ 5星 · 34张）
  - [ ] 预览缩略图（前 8 张）
  - [ ] "全部查看 / 进入 Culling" 按钮
- [ ] 页面内容：
  - [ ] 6 个区块（5★ → 1★ → 未评分），调用 statistics API 显示数量
  - [ ] 点击进入各区块 → 展开 GalleryViewer（复用，rating filter）
  - [ ] GalleryViewer 内开启 isSelectionMode → 批量操作可用

### 1.5 前端 — 批量操作集成

- [ ] 复用 `AssetSelectControlBar`（删除、移入回收站、加入相册、评分）
- [ ] 确认评分后自动刷新当前区块数量

---

## Phase 2：AI 评分基础（基准模型）

> 目标：异步对全库照片评分，结果可用于 Culling 模式的 AI 辅助分组。

### 2.1 数据库

- [ ] `server/src/schema/tables/asset-quality.table.ts` — 新建表定义
  ```
  asset_id, asset_category, ai_quality_score, ai_base_score,
  ai_personal_score, ai_score_version, personal_model_version,
  ai_scored_at, deletion_reason
  ```
- [ ] 生成数据库迁移文件 (`pnpm --filter immich run migrations:generate`)

### 2.2 ML 模型集成

- [ ] 调研基准模型选型：NIMA / MUSIQ / IAA-Net（哪个最易集成）
- [ ] `machine-learning/immich_ml/` — 新增 aesthetic scoring 推理接口
- [ ] 后端 ML repository 新增调用

### 2.3 BullMQ Job

- [ ] `server/src/enum.ts` — 新增 `QueueName.AiScoring` 和相关 `JobName`
- [ ] `server/src/services/ai-scoring.service.ts` — Job handler
  - [ ] 队列全量资产评分 Job
  - [ ] 单资产评分 Job
- [ ] 上传新照片时自动触发评分 Job

### 2.4 API & 前端

- [ ] `GET /culling/statistics` 扩展，加入 AI 分段统计
- [ ] `/culling/rating` 页面加入 AI 评分视图切换（"用户评分 / AI评分"）
- [ ] 缩略图上叠加 AI 分数徽章

---

## Phase 3：增强功能

### 3.1 pHash 重复检测

- [ ] `asset_quality` 表新增 `perceptual_hash BIGINT` 字段
- [ ] Python ML 服务集成 `imagehash` 库计算 pHash
- [ ] 汉明距离查询（PostgreSQL 位运算）
- [ ] Culling 模式内：相似组自动归组展示

### 3.2 工作队列（导入批次维度）

- [ ] `asset` 表新增 `processed_at TIMESTAMPTZ` 字段
- [ ] 上传时自动设 `processed_at = NULL`
- [ ] `/culling` 中控页新增"按导入批次"维度
- [ ] 批次处理完成后标记 `processed_at = NOW()`

### 3.3 个性化评分模型

- [ ] CLIP 向量 + 轻量分类器训练流程
- [ ] 时间衰减权重 (`exp(-λ × days_ago)`)
- [ ] 动态权重融合（base score + personal score）
- [ ] 隐式信号采集（下载、收藏、Stack 主图、相册封面）
- [ ] 模型自动重训触发机制（累积 20 条新数据后）

### 3.4 Culling 深度功能

- [ ] 并排对比视图（pHash 相似组内对比）
- [ ] Culling 进度保存（可中断后继续）
- [ ] 分组缩略图密度自适应（低分组小图、高分组大图）
- [ ] 键盘快捷键体系（Tab 切换分组、Ctrl+A 全选、Del 删除）

---

## 已完成

- [x] Docker 开发环境配置（`docker/docker-compose.yml` 改名为 `immich-dev`）
- [x] 手动评分键盘快捷键修复（`refactor: star rating` 引入的 `bind:cursor` 问题）
- [x] 评分成功后 Toast 提示（`rating-action.svelte`）
- [x] 各功能模块规划文档（planning/ 目录）

---

## 技术债 & 待决策

- [ ] 基准美学模型选型最终确认（NIMA / MUSIQ）
- [ ] `deletion_reason` 存 `asset_quality` 表还是单独操作日志
- [ ] pHash 存储类型：`BIGINT` vs `bit(64)`
- [ ] 工作队列"批次"定义：按上传时间聚合？还是用户手动命名？
- [ ] 个性化模型结构：线性回归 vs 小型 MLP，最少数据量阈值
