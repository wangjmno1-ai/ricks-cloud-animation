# fahniazz 技能库本地改版：配色分工

本包是本地可复用项目，不是上游官方发布。原始来源见 `upstream-commit.txt`、`LICENSE-upstream`。

- 规则入口：`skills/cartoon-3d-short/SKILL.md`
- 原片依据和检查方式：`skills/cartoon-3d-short/references/palette.md`
- 《一根葱》生效的配色计划：`src/checkout/palette-plan.json`
- 门禁脚本：`src/palette/validate.mjs`
- 出图和成片默认都读同一份计划。其他文案先做自己的计划，不把超市色卡当通用配方。新场景要把自己计划的色卡绑定到对应材质。

在 Node 24 环境的包根目录运行：

```bash
npm ci
npm run palette:check
npm run palette:test
npm run palette:stills
```

默认使用 Remotion 可用的 Chromium，也能用环境变量 `CHROME` 指定兼容 Chrome 路径。查看 `out/` 的新关键帧。全片命令 `npm run checkout:render` 需另外安装 Python 3、NumPy、FFmpeg 和中文字体 Noto Sans CJK SC。完整视频不是本次技能更新的验收前置条件。
