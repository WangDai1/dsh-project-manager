# DSH Project Manager

**English** | [简体中文](README.md)

A natural-language project manager for DeepSeek Harness. It combines requirements, durable file-based plans, cross-session recovery, and evidence-based acceptance.

## Quick start

Open the target project directory in DSH and send:

```text
pm init — inspect the project and create minimal project records
pm plan — break CSV export into implementation and test tasks
pm run T01 — execute a specific task
pm status — show progress and verification evidence
pm resume — recover the latest work from project files
pm auto — continue within the stated goal through verification
```

`pm` phrases are chat intents, not shell commands. You can also invoke the `dsh-project-manager` skill and describe the task in plain language. Simple questions and one-off fixes stay lightweight.

## How it works

```mermaid
flowchart LR
  U[User goal] --> M[dsh-project-manager]
  M --> P[prd-manager\nRequirements and versions]
  M --> F[planning-with-files\nPlans and progress]
  M --> D[Native DSH Goal · Todo · Subagent]
  P --> V[Task IDs and acceptance]
  F --> V
  D --> V
  V --> R[Test evidence and handoff]
```

Product requirements live in `docs/prd/<version>/`; execution records live in `.planning/<plan-id>/`. Stable task IDs link the two. Each phase records test results: the checker validates record structure, while actual acceptance still depends on project test evidence. To resume across sessions, reopen the same project directory and send `pm resume`.

## Install and test

Requires Node.js 22 or later. The installer provides `install`, `update`, and `uninstall` commands; use `--root <skills-directory>` to select an installation root. The default is `~/.agents/skills`. It preserves and reports pre-existing hand-managed skill directories rather than overwriting them. Backups are stored beside the skills root under `.dsh-backup-*`.

```bash
node install.mjs install
node install.mjs update
node install.mjs uninstall
node tests/check.mjs
node tests/install.mjs
node tests/demo.mjs
```

Review `install.mjs` before use; existing skill contents should never be silently overwritten.

## Sources and licenses

- Custom manager and recovery checker: this repository, MIT; see [LICENSE](LICENSE).
- PRD workflow based on [kociii/prd-manager](https://github.com/kociii/prd-manager), pinned to [`51c955e`](https://github.com/kociii/prd-manager/tree/51c955eb02b201e7c81f31d7909c9a8fd32042b8), MIT, copyright ziyi; see `stage/prd-manager/LICENSE`.
- File-planning workflow based on [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files), pinned to [`e19a7a1`](https://github.com/OthmanAdi/planning-with-files/tree/e19a7a10a201e7affea7ff00c1a6bfb21a2444e5), MIT, copyright Ahmad Adi; see `stage/planning-with-files/LICENSE`.
- `demo/` is a reproducible recovery fixture, not a real business implementation.

DSH compatibility depends on the installed runtime. The adapted skills use built-in DSH Goal, Todo, and Subagent; they do not enable incompatible native plugins, automatic context injection, or exit gates. A native plugin and visual dashboard remain future directions.
