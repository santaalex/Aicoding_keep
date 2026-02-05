## AIcoding Keep（90 分钟 DEMO）核心纯享版 PRD & 架构方案

> **一句话**：移动端 H5 做一个「1 分钟训练 + 一键打卡」闭环，数据写入明道云 HAP。  
> **目标**：90 分钟内从 0 到能演示（不追求完美架构，只要可扩展且不耦合）。

---

### 0. 范围（只留核心）

#### ✅ 必做（P0）
- 建档：年龄 / 身高 / 体重 / 目标（减脂/增肌/塑形/体能）
- 生成今日 1 分钟训练：固定模板（20s×3）
- 60 秒倒计时训练：可暂停/继续
- 计算 kcal（估算）：MET 简化公式
- 保存打卡到 HAP
- 首页展示最近 5 条打卡

#### ❌ 全部不做（本 DEMO）
- 登录/账号体系（用 `user_id` 或 `device_id`）
- 视频/动图、徽章、分享、挑战赛、复杂推荐、饮食/医学建议
- 复杂分层/DDD 大拆分（避免拖慢 90 分钟节奏）

---

### 1. 用户流程（唯一主线）
1) 首次打开 → 填建档  
2) 点击「生成今日训练」→ 展示 3 段动作  
3) 点击「开始」→ 60 秒倒计时按段提示  
4) 结束 → 显示 kcal 估算 → 点击「保存打卡」  
5) 返回首页 → 看到最近 5 条记录

---

### 2. 核心规则（最小可解释 AI）

#### 2.1 训练生成（规则版）
- **模板**：`20s × 3`（总 60 秒）
- **动作库**：内置 10 个无器械动作（见附录）
- **选择规则（够用即可）**：
  - 先按 `goal` 选择一个动作池（例如减脂偏全身动态、塑形偏核心）
  - 从池里抽 3 个不重复动作
  - 同一用户同一天稳定：用 `YYYY-MM-DD + user_id` 作为 seed（演示稳定）

#### 2.2 kcal 估算（MET 简化）
\[
kcal = MET \times 体重(kg) \times 时长(h)
\]
- 时长固定 60 秒 = \(1/60\) 小时
- DEMO MET：低=6 / 中=8 / 高=10（按 goal 粗略映射即可）
- UI 必须提示：估算值有误差（动作规范度/间歇/个体差异）

---

### 3. 数据结构（HAP 最小两张表）

> 只要这两张表就能跑通闭环；字段名可按你的 HAP 命名习惯调整。

#### 3.1 `user_profile`
- `user_id`（Text，标题）
- `age`（Number）
- `height_cm`（Number）
- `weight_kg`（Number）
- `goal`（SingleSelect：减脂/增肌/塑形/体能）

#### 3.2 `checkins`
- `user_id`（Text）
- `checkin_date`（Date）
- `duration_sec`（Number，固定 60）
- `kcal_est`（Number）
- `plan_json`（LongText/Text：保存当次 3 段动作 JSON 快照）

---

### 4. 极简架构（保证 90 分钟能落地）

#### 4.1 模块划分（只保留 3 块）
- **UI（pages/components）**：渲染 + 收集输入 + 触发事件
- **Core（纯函数）**：`generatePlan()`、`estimateKcal()`、`seededPick()`
- **Data（适配器）**：`saveProfile()`、`saveCheckin()`、`listRecentCheckins()`

> 这就是最小的“解耦”：UI 不写业务规则，业务规则不关心 HAP，数据层可替换。

#### 4.2 最小接口（2 个 Repository 就够）
- `ProfileRepo`
  - `get(): Profile | null`
  - `save(profile): Promise<void>`
- `CheckinRepo`
  - `create(checkin): Promise<void>`
  - `listRecent(userId, limit=5): Promise<Checkin[]>`

**实现建议（DEMO 实用）**：
- 主实现：`HapRepo`（写入 HAP）
- 兜底实现：`LocalRepo`（localStorage）
- 失败策略：HAP 写失败就落地 Local（不做复杂 outbox，避免超时）

#### 4.3 训练倒计时（1 个小状态机）
- 状态：`idle` → `running` ↔ `paused` → `completed`
- 事件：`START`、`TICK`、`PAUSE`、`RESUME`、`FINISH`

---

### 5. 90 分钟实施切分（按这个做基本能完工）
- **0–15 min**：H5 页面骨架（首页/训练/完成）+ Profile 表单
- **15–30 min**：动作库 + `generatePlan()`（20s×3）
- **30–45 min**：Timer 状态机 + 60s 倒计时 + 段落提示
- **45–55 min**：`estimateKcal()` + 完成页
- **55–75 min**：Data 适配器：先 LocalRepo 跑通闭环
- **75–90 min**：接入 HAP（HapRepo）+ 最近 5 条列表展示

---

### 6. 配置与安全（演示也别踩坑）
- MCP 只用于 IDE 侧自动建表/查表；H5 运行时按需走 API/代理
- 不要在公开材料里放明文密钥；本文件仅留打码记录

**打码留档**：
- MCP Server：`hap-mcp-AIcoding Keep`
- MCP URL：`https://api.mingdao.com/mcp?HAP-Appkey=42b170…&HAP-Sign=NmVkZj…`

---

### 附录 A：最小动作库（10 个）
- 原地踏步（低强度）
- 开合跳（中强度；膝踝不适可替换踏步）
- 深蹲（可替换半蹲）
- 臀桥
- 平板支撑
- 登山跑（可替换慢速登山）
- 跪姿俯卧撑（或墙面俯卧撑）
- 仰卧卷腹（可替换死虫）
- 弓步（小幅度）
- 侧平板（可选）

