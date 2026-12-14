# dsh-engram v0.9.8

偏好自动捕获加固 + 记忆列表批量操作（[#19](https://github.com/skepsun/dsh-engram/issues/19)）。

## 修复与改进

### 偏好自动捕获（`lib/preference.js`）

- **保留上下文**：提取到的目标词在同一句前半部分已出现过时（如「该ASK就ASK，不该ASK别ASK」），整句存为 `user rule: …`，不再只存会反意的 `user avoid: ASK`。
- **批评不当偏好**：含「低级错误」「怎么又」「又犯」「说过多少」「搞错/改错」等纠错语气的消息不再捕获。
- **垃圾片段过滤**：括号不成对的路径碎片、2 个以上路径的枚举、「…之类/等等」结尾的片段、空捕获一律丢弃。
- **问句过滤**：句末「吗／呢」（含后跟 `/` 等标点）按问句跳过。

### 待确认区

- 自动捕获的偏好带 `pending` 标签，确认前不进入 `[ENGRAM]` 索引（`engram_recall` 仍可召回）。
- 新增 `store.confirmMemory()` 与 `POST /memories/confirm`；确认后移除 `pending`、加 `confirmed`。
- 手动 `engram_store` 的偏好不受影响；升级前已存的条目没有 `pending`，保持原状。

### 记忆列表批量操作（客户端）

- 每行勾选框、「全选当前页」、「选中全部筛选结果」、「选中待确认」。
- 批量归档、批量删除（只弹一次确认）、批量确认。
- 新增俄语词条。

## 测试

- `test/preference.test.mjs`：对比句整句存储、批评/问句/碎片过滤、待确认区流程。
- `test/api.test.mjs`：`/memories/confirm`。

## DSH 版本支持

- **支持的 DSH 范围**：`>=0.1.2-alpha.2 <0.3.0-0`
- **最后验证日期**：2026-12-14
