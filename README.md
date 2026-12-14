# DSH Project Manager

**中文** | [English](README.en.md)

为 DeepSeek Harness 提供自然语言项目总控，组合需求管理、文件化计划、跨会话恢复和证据驱动验收。

## 快速开始

在 DSH 打开目标项目目录后：

```text
pm init 接管当前项目并建立最小项目记录
pm plan 为 CSV 导出拆解实现与测试任务
pm run T01 执行指定任务
pm status 查看进度和验证证据
pm resume 从项目文件恢复上次工作
pm auto 在当前目标内持续推进并验收
```

`pm` 是聊天意图，不是终端命令。也可直接加载 `dsh-project-manager` 技能并用自然语言描述。简单问答和单点修复保持轻量。

## 工作方式

```mermaid
flowchart LR
  U[用户目标] --> M[dsh-project-manager]
  M --> P[prd-manager\n需求与版本]
  M --> F[planning-with-files\n计划与进度]
  M --> D[DSH Goal · Todo · Subagent]
  P --> V[任务编号与验收]
  F --> V
  D --> V
  V --> R[测试证据与交接]
```

产品需求放在 `docs/prd/<version>/`；执行记录放在 `.planning/<plan-id>/`。两者通过稳定任务编号关联。每个阶段记录测试结果；脚本检查记录格式，实际业务验收仍以项目测试证据为准。跨会话继续时打开同一个项目目录并发送 `pm resume`。

## 安装与测试

需要 Node.js 22 或更新版本。安装器提供 `install`、`update`、`uninstall` 子命令，可用 `--root <技能目录>` 指定安装根目录；默认 `~/.agents/skills`。卸载只处理安装器可验证的管理目录，既有同名手工技能保留并报告。变更前备份放在技能根目录同级的 `.dsh-backup-*`。

```bash
node install.mjs install
node install.mjs update
node install.mjs uninstall
node tests/check.mjs
node tests/install.mjs
node tests/demo.mjs
```

使用前先检查 `install.mjs` 的实际操作范围；技能目录中的既有内容不会静默覆盖。

## 来源与许可

- 自定义总控与恢复检查：本仓库，MIT，见 [LICENSE](LICENSE)。
- PRD 管理流程基于 [kociii/prd-manager](https://github.com/kociii/prd-manager)，上游固定提交 [`51c955e`](https://github.com/kociii/prd-manager/tree/51c955eb02b201e7c81f31d7909c9a8fd32042b8)，MIT，版权 ziyi；见 `stage/prd-manager/LICENSE`。
- 文件计划流程基于 [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files)，上游固定提交 [`e19a7a1`](https://github.com/OthmanAdi/planning-with-files/tree/e19a7a10a201e7affea7ff00c1a6bfb21a2444e5)，MIT，版权 Ahmad Adi；见 `stage/planning-with-files/LICENSE`。
- `demo/` 是可复现的恢复样例，不包含真实业务实现。

DSH 兼容性取决于当前安装版本。随仓库的适配技能使用 DSH 内置 Goal、Todo 和 Subagent；不会启用不兼容的原生插件、自动注入或退出门控。原生插件和可视化面板属于未来方向。
