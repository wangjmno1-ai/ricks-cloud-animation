# 云端短片动画库
Remotion + Three.js + SVG 的短片制作工程。当前主入口 src/index.ts。库里有场景配色与光源、人物与卡通道具、空间与视差、道具互动、动作触发运镜，以及人物追视和表情。可先读 DIRECTOR-R.md 再看 src/director-r/。
 
## 运行
项目主线使用 Node.js 24 或以上。
 
    npm ci
    npm run director:test
    npm run studio
    npm run render -- examples/director-r-seven-skills.json out/main
 
如果需要用已有 Chromium，设置 CHROME 为其可执行文件路径。主入口不需要任何第三方 API 密钥。
 
## 建议审查路径
- src/index.ts、scripts/director-r.mjs：入口与渲染调用。
- src/director-r/rules.mjs、scene-color.mjs、work-surface.mjs：分镜、显式色卡、人物与台面的尺度。
- src/director-r/action-camera.mjs、bakery-action.mjs、baker-performance.mjs：看实际道具反馈切镜、手与挡片、头和眼睛追视。
- src/director-r/DepthWorld.tsx、CardLight.tsx：空间层、受光与卡片素材。
- skills/cartoon-3d-short/references/r-integrated：独立技能与可复用 SVG。
 
保留早期花摊、超市、客厅等代码供对照。部分早期演示依赖本地素材或历史输出，不是独立运行的正式主线。依赖按 package-lock.json 安装。
 
## 授权和排除
保留上游 fahniazz/claude-shorts-skills 的 MIT 许可和来源提交信息。本仓库不含创作者参考视频、第三方截帧、渲染输出、缓存或密钥。素材包的时间码与测量记录保留。CarrotTrain 免费 GLB 不允许独立再分发，未上传；如需跑旧超市样例，按 CHECKOUT-IMPORTED-STORE.md 自行从原发布页获取。
