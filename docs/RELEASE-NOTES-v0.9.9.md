# dsh-engram v0.9.9

兼容 DSH 0.3，并修复压缩引擎在较新宿主上无法挂载的问题。

## 修复

### 压缩引擎在 DSH ≥ 0.2.3 上挂载失败（`lib/context-gc.js`）

- **根因**：新版 `BasicCompactionEngine` 的构造函数会读取 `this.ctx.sessionProjections`，而我们的子类只声明了 `llm` / `tokenMeter` / `sessions`。经 loader 挂载时该服务不会被注入，构造抛出 `Cannot read properties of undefined (reading 'register')`，Context GC 引擎起不来。
- **修复**：新增 `engineInject(Base)`，子类的 `static inject` 取「我们的三项」与「基类自身声明」的并集，对新旧版本都成立。

## 兼容性

- DSH 范围从 `>=0.1.2-alpha.2 <0.3.0-0` 放宽到 **`>=0.1.2-alpha.2 <0.4.0-0`**（`engines.dsh`、5 个 peer、发布前检查、CI 同步）。
- `0.3.0-rc.2` 的 peer 包相对 `0.2.3-alpha.4` 只有注释与依赖版本号变化，无 API 破坏。
- `dsh-web-app` 新增的 `chat` 预设会被 Context GC 接线按「布局不匹配」跳过（与 `minimal` 预设行为相同），不会自动启用 Context GC。

## 测试

- 夹具补充 `sessionProjections` 桩；两个反例测试同时接受「构造时即报缺 inject」。
- 在 peer 包 `0.1.7`、`0.2.3-alpha.4`、`0.3.0-rc.2` 下分别跑完整套件，均仅剩与本次无关的 `g6-sandbox` 沙箱用例失败；打包导入检查通过。

## DSH 版本支持

- **支持的 DSH 范围**：`>=0.1.2-alpha.2 <0.4.0-0`
- **验证方式**：peer 包层面的单元测试与打包导入检查；并在真实 DSH `0.3.0-rc.2` 宿主上跑通 `npm run host:probe`（默认与 `--gc` 两种配置，压缩引擎挂载与 pressure 路径正常）。**尚未做真实对话级验证**（[ENGRAM] 注入、召回、GUI 记忆列表在 0.3 上未实际点测）
- **最后验证日期**：2026-12-15
