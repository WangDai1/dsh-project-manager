# Contributing · 参与贡献

Please include the OS, Node.js and DSH versions, a minimal example and expected vs actual output. Remove private project content and personal paths from logs.

请在 PR 中说明改动和对应的测试结果。新用例使用独立临时目录，保留上游许可证。修改上游副本时注明来源、版本与差异。

```sh
node tests/check.mjs
node tests/install.mjs
node tests/demo.mjs
```

Use Node.js 22 or 24. Tests run directly from the repository root without npm dependencies.
