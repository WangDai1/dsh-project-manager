# DSH 项目管理器 · 使用手册

在 DeepSeek Harness 打开目标项目根目录，在聊天框输入下面的句子。pm 是聊天短语，无需终端或斜杠。若识别有误，直接点名 dsh-project-manager。

## 最常用的三句话

1. `pm init 接管当前项目，梳理已有功能、风险和下一步，只建档。`
2. `pm auto 给订单列表增加 CSV 导出，保留当前筛选条件，处理中文和带逗号的字段。完成开发和测试后给出结果，保留本地变更。`
3. 换对话后打开同一个目录，发 `pm status` 查看进度，再发 `pm resume`。如果有多个计划，加上计划 ID。

## 入口速查

| 输入 | 结果 |
|---|---|
| pm init | 盘点并补建项目记录 |
| pm new | 起草独立版本需求 |
| pm plan | 任务依赖、验证方法，停在计划阶段 |
| pm run T01 | 只执行指定任务并验证 |
| pm auto | 在既定目标内连续推进，遇阻记录 |
| pm status | 只读进度和证据 |
| pm resume | 读盘核对后继续 |
| pm review | 只读审查需求与实现差异 |
| pm verify | 验收、记录结果及遗漏 |
| pm archive | 核实验收后归档，保留历史 |
| pm next | 只读建议下一步 |

## 文件与兼容性

- [PRD Manager](https://github.com/kociii/prd-manager/tree/51c955eb02b201e7c81f31d7909c9a8fd32042b8) 0.3.0 按需维护 `docs/prd/<版本>/`。本机可用 `uv run --offline --no-project python` 调用配套 Python 脚本。
- [Planning with Files](https://github.com/OthmanAdi/planning-with-files/tree/e19a7a10a201e7affea7ff00c1a6bfb21a2444e5) 3.32.1 中文适配版在 `.planning/<计划ID>/` 保存计划、发现和进度。保留三模板，移除其他宿主钩子与历史访问。跨设备续做需携带项目及隐藏计划目录。
- 总控使用 DSH 原生 Goal、Todo、子代理及 Node.js 检查器。阶段记录通过仍需实际业务测试。运行持续时间取决于 DSH 会话和目标状态。关闭应用后请重新打开项目并发送 `pm resume`。
- 本机 DSH 0.3.0-rc.1 超出 dsh-planning-with-files 1.0.4 声明的兼容范围，保留原有插件设置。未启用 `/pwf`、自动计划注入或强制退出检查。

## 复测、迁移与回滚

在解压目录运行 `node tests/check.mjs`。以 demo 为根发 `pm status`，预期 1/2 已验证，T02 待测。demo 是交接样例，项目本身没有完整导出程序。

本机已安装。迁移时只复制压缩包 stage 下的三个技能目录到 `~/.agents/skills/`，如有同名目录先备份。回滚时把 `dsh-project-manager`、`prd-manager`、`planning-with-files` 三目录移到技能目录之外，保留各项目文档。若目录尚未刷新，重新开启会话。
