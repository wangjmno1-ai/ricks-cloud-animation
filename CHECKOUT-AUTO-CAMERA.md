# 《一根葱》自动选镜测试

模式：原库 Palace 卡通模板的镜头函数，非 Minecraft。`src/upstream/palace/story.ts` 保留上游函数，只额外导出 G / H / run。来源为上游提交 `1a9027f409d3ea1387b8207bb6a150a22bd35de3` 的 `skills/cartoon-3d-short/templates/palace/story.ts`。

本地适配器把字幕里的可识别事件分类为交代空间、动作、两人互动、证据特写和收尾。上游 G 按两人的站位计算取景距离，H 用同一套镜头推进曲线。候选角度用现成商店模型做遮挡和取景检查，而不是在六个镜头各写一个机位。对白时间和演出动作没有重做。

`node scripts/checkout-camera-plan.mjs` 打印选镜。当前是已分节拍的字幕输入，不是把任意剧本变成完整分镜。增加新剧情类型需补检测词或显式事件类型。机位避让是启发式，不代表运镜审美已经通过。

宽景的景深关闭，雾也移到远处。从原素材包单独取得的商业授权 GLB 不随本代码包再分发。

店员入场：原有 `bodySide` 步态仍使用。以相机投影测量路径向左或向右，而不是固定镜像；用实际行走距离换算步长和相位，走完后才朝道具方向转。用 `node checkout-walk-render.mjs` 只重渲入场、停步和接道具这一段，其他镜头不改。

后续审片反馈：店员入场动作容易把 2D 卡片转成窄片。现成店版本改为从开场就在收银工位，入场节拍只换表情和眨眼。取消身体转向补偿，不改变 G/H 选镜规则。测试 `node checkout-idle-render.mjs` 只重出原片第 6–8.5 秒；正式拿葱动作从 8.55 秒开始，不在本测试段。

## 已验证：扫码反馈后切反应
当前默认的 AutoCameraCheckout 在已有推进函数上增加事件切镜，旧顺序可用 LegacyCameraCheckout 对照。camera:plan 会输出实际镜头顺序，附 --legacy 输出旧计划。详情见 skills/cartoon-3d-short/references/evidence-cutting.md。

2026-12-06 审片修正：原 B 版能读绿灯，但看不出葱由什么托住，判定不通过。已将可见接触加成实物特写的硬门槛；原位放稳后才允许切进。统筹逻辑与原库相机函数分离。
