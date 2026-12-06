---
name: cartoon-3d-short
description: 在 fahniazz/claude-shorts-skills 的本地改版中制作 2D 角色、3D 场景的竖屏卡通。布景和上色前，按带时间戳的参考画面分配颜色的叙事用途，用真实渲染帧验收。
---

# 卡通短片：配色分工

这是对 [上游 cartoon-3d-short](https://github.com/fahniazz/claude-shorts-skills/tree/1a9027f409d3ea1387b8207bb6a150a22bd35de3/skills/cartoon-3d-short) 的本地扩展，不改上游仓库。场景仍用上游环境、材质、分层和光线规则。

1. **先看片，再定用途。** 同类情境优先。读 [配色规则](references/palette.md)。先用文案找哪件道具负责告诉观众信息，再为背景大面、第二色块、点色和阴影说明作用。不能先决定全套浅绿米色，然后只在后期加亮；也不要用一个固定明暗比例套所有情境。
2. **先写场景计划，再出图。** 从 `src/checkout/palette-plan.json` 找格式：时间戳、镜头焦点、实物名、空间层、色值、哪些颜色入镜。新故事重新选计划，不要拿超市色卡当默认。计划要由该场景的材质代码读取，不能写在文档里却让渲染另用默认配色。
3. **挡错不等于好看。** 用 `npm run palette:check` 做结构门禁，再用 `npm run palette:stills` 出宽景、动作点、道具特写。在手机大小做同镜头对照，检查主次、亮度、色块是否压住角色和道具。只调了曝光或者照旧配色，重做而不标通过。
4. 通过人工验收再完整渲染。当前超市场景 `npm run checkout:render` 默认从配色计划读色；用 `LEGACY=1` 仅重跑历史对照。

## 自动选镜（现成小店验证版）

同一场景先把字幕分成剧情节拍。运行 `npm run camera:plan` 生成选镜表，再跑 `npm run camera:stills` 看宽景、动作和证据特写；整片用 `npm run camera:render`。必须调用 Painted 的 `G/H/run`，不要拿仅用于 Minecraft 的 `camera_recipes.json` 当卡通模板运行。宽镜关闭景深和近雾，证据特写才开。自动挡位探测不能保证所有手、脸都不被遮挡；保留失败结果供检查，不把手改机位说成自动。

### 本地扩展：证据可读后再切反应
本项目在已有自动选镜上启用已验收的事件切镜。先确认观众该看懂什么；有同一事件的可见证据和真实反应时，先拍证据，在足够可读的时间后再切反应。无证据或可见窗口不够时保留原镜，不编造反馈。规则、实测与使用限制见 [证据切镜](references/evidence-cutting.md)。
