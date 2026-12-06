# 现成商店测试：CarrotTrain 免费样包

来源：https://carrottrain.itch.io/331-models-low-poly-supermarket-kit#demo 。免费包的 GLB 从发布页下载；模型允许成品商用，但不允许独立再分发。只交付渲染视频，不把 GLB 放进交付的源码包或模型包。

只读取 GLB 的 `01_Completed_Store`，忽略同一文件中的独立模型陈列区。静态面合批仅是渲染优化，保留商店原有货架、商品、台面、扫码玻璃、地面与颜色。脚本把该收银区坐标接到《一根葱》的角色和道具动画；站位、相机和局部布光适配店内空间。没有替换家具，也没有把旧版自行搭建的卖场一并放入新镜头。

`node checkout-asset-stills.mjs` 验证关键帧。`node checkout-asset-render.mjs` 导出画面，`CARROT_ASSET=1 python checkout-finish.py` 合并原有中文字幕、音效。
