<div align="center">

<p align="center"><img src="docs/assets/bbtv-startup-banner.svg" width="960" alt="BBTV 启动字标"><br>
<a href="https://bbtv.ainivox.cn/">官网</a> · <a href="https://bbtv.ainivox.cn/features/">功能介绍</a> · <a href="https://bbtv.ainivox.cn/#download">下载中心</a> · <a href="https://bbtv.ainivox.cn/models/">模型教程</a> · <a href="https://bbtv.ainivox.cn/guides/">使用指南</a> · <a href="https://bbtv.ainivox.cn/docs/">开发者文档</a></p>

# BBTV 无限画布 · Windows 本地 AI 图片、视频与声音创作

<a href="https://github.com/BBAIGC/BBTV-AI-Canvas/releases/latest"><img height="32" alt="版本 v0.2.91" src="https://img.shields.io/badge/版本-v0.2.91-2563eb?style=for-the-badge"></a>
<a href="https://bbtv.ainivox.cn"><img height="32" alt="Windows 10 / 11" src="https://img.shields.io/badge/Windows-10%20%2F%2011-0078d4?style=for-the-badge"></a>
<a href="#开始使用下载与安装"><img height="32" alt="本地永久免费" src="https://img.shields.io/badge/本地功能-永久免费-16a34a?style=for-the-badge"></a>
<a href="#开始使用下载与安装"><img height="32" alt="无需购买 API" src="https://img.shields.io/badge/API-无需购买-0891b2?style=for-the-badge"></a>
<a href="#agent-control"><img height="32" alt="MCP Agent 控制" src="https://img.shields.io/badge/MCP-Agent%E6%8E%A7%E5%88%B6-3b82f6?style=for-the-badge"></a>

**支持的本地模型**

<a href="https://huggingface.co/Qwen/Qwen-Image"><img height="32" alt="通义千问 Qwen Image" src="https://img.shields.io/badge/Qwen-Image-615ced?style=for-the-badge"></a>
<a href="https://huggingface.co/Comfy-Org/MOSS-Image"><img height="32" alt="MOSS Image" src="https://img.shields.io/badge/MOSS-Image-18877d?style=for-the-badge"></a>
<a href="https://huggingface.co/black-forest-labs/FLUX.1-Krea-dev"><img height="32" alt="FLUX Krea" src="https://img.shields.io/badge/FLUX-Krea-444444?style=for-the-badge"></a>
<a href="https://huggingface.co/Tongyi-MAI/Z-Image-Turbo"><img height="32" alt="Z Image" src="https://img.shields.io/badge/Z-Image-e27132?style=for-the-badge"></a>
<br>
<a href="https://huggingface.co/Comfy-Org/MiniMax-H3"><img height="32" alt="MiniMax H3" src="https://img.shields.io/badge/MiniMax-H3-3959c8?style=for-the-badge"></a>
<a href="https://huggingface.co/Comfy-Org/MiniMax-H3-Image"><img height="32" alt="MiniMax H3 Image" src="https://img.shields.io/badge/MiniMax-H3_Image-7754be?style=for-the-badge"></a>
<a href="https://huggingface.co/numz/SeedVR2_comfyUI"><img height="32" alt="SeedVR2" src="https://img.shields.io/badge/SeedVR2-放大-278a6a?style=for-the-badge"></a>
<a href="https://huggingface.co/Qwen"><img height="32" alt="Qwen 视觉" src="https://img.shields.io/badge/Qwen-视觉反推-615ced?style=for-the-badge"></a>

[使用说明](#从参考素材到完整创作) · [下载安装](#开始使用下载与安装) · [模型下载](MODELS.md) · [智能体部署](#让智能体协助部署) · [版本清单](release-notes/0.2.91.md) · [Agent 控制](#agent-control)

</div>

<!-- BBTV_MCP_ANNOUNCEMENT_START -->
**v0.2.9 · 2026年12月26日发布**，已接入 MCP，可让智能体直接操作画布。[查看 Agent 控制与接入方式](#agent-control)。
<!-- BBTV_MCP_ANNOUNCEMENT_END -->

<!-- BBTV_BRAND_START -->
**BBTV AI Canvas（BBTV 无限画布）** 是 Windows 本地 AI 无限画布创作软件，支持 ComfyUI 图片与视频生成、智能分镜、高清放大及 MCP 智能体控制。本地功能永久免费，使用本地模型无需购买 API；可选云端服务按服务商规则计费。

BBTV AI Canvas is a free Windows local AI infinite canvas for ComfyUI image and video creation, storyboarding, upscaling and MCP agent control.
<!-- BBTV_BRAND_END -->

![MiniMax H3 视频生成：画布中的生成耗时与实际画面](docs/assets/video-generation-speed.png)

## 从白模到成片 · 动作迁移

左边是白模动作，右边是 Tela H3 生成的角色。两边共用白模原声，慢放可对照同一段动作。播放时留意转身时肩膀和手腕的节奏、前景人物经过时的遮挡，以及镜头从平视转为仰拍时，木梁和光影如何跟着变化。

https://github.com/user-attachments/assets/5e7efffe-b781-41a0-ae8b-976c2b416763

模板由 [@池鱼](https://bbtv.ainivox.cn/community/chiyu.html) 提供 · [查看生成参数](https://bbtv.ainivox.cn/docs/video-replacement/#tela-swap-028)

**一段动作可以试穿不同角色。** 在模板库搜索「动作迁移 · TELA 版」，点「使用模板」。把真人、动画或白模片段接到「动作视频」，把人物图接到「角色参考」。视频提供动作和运镜，参考图提供角色外观。发型与服装可以各自选择来自原片还是参考图，也可以保留原声。要换场景，在提示词中描述环境、光线和镜头运动即可。

**先看动作，再精修细节。** 首次打开模板默认选用 Tela H3。它通过 ComfyUI 的 Mie 插件配合 Tela 和 Ref2VA 权重运行。选择 720p 或 1080p 时，可先在 480p 完成第一轮采样，再在潜空间放大到目标档位。开启「连续二采」，会在同一节点继续精修，默认一采 8 步、二采 4 步、二采降噪 0.35。两项可以独立开关，方便比较细节与耗时。

## 个人中心 · 查看创作记录

打开「设置 → 个人中心」，可以从一年里的创作热力图查到某一天，再从模型排行定位到每次请求。下面是 **AIGC-BBTV 的模拟示例**，共 7,600 次请求、186 个创作日。

![个人中心全部视图，展示按来源汇总的创作热力图、模型用量和请求记录](docs/assets/profile-029.webp)

- **对比本地和云端。** 切换「全部」「本地」「云端」时保留日期和页面位置。点右上角刷新，数字、模型用量条和热力图依次更新。
- **回看创作节奏。** 查看成功生成数、创作天数、单日峰值和连续创作天数。悬停某一天查看成功与失败次数，按住 Shift 再点另一日期，可对比一段时间的记录。
- **查找具体请求。** 按图片、视频、文字和音频查看用量，点模型名称筛选请求日志，核对结果、分辨率或令牌数和耗时。
- **估算本地节省。** 在「全部」或「本地」查看本地图片、视频按同类云端公开价格折算的金额。点问号查看估算口径，金额未扣本地运行成本。

<!-- BBTV_KREA2_FEATURE_START -->
## Krea2 风格与连续双采

Krea2 的影视柔光、风格滤镜可逐项调节；支持连续双采、MOSS → Krea2 和成图二采，原图保留。缺少配套时按文件下载并校验。

| 银发云宫 · 柔光与滤镜双采 | 紫藤金饰 · 柔光双采 |
|---|---|
| ![银发云宫](docs/images/krea2/silver-selected-dual.jpg) | ![紫藤金饰](docs/images/krea2/wisteria-selected-dual-soft.jpg) |

[查看采样参数、真实4K验证与来源说明](docs/Krea2采样与风格对照.md)。双采可能改变细节，不承诺逐像素保内容；三款固定 LoRA 通过独立资源库下载，安装包不捆绑权重。
<!-- BBTV_KREA2_FEATURE_END -->

## 声音克隆与音色库

在音频节点录制 3–30 秒清晰人声，或上传已有的声音样本。输入新台词，就能用这个音色在本地生成配音。「音色库 → 我的音色」会保存克隆音色，下次可按名称查找、试听，继续给同一个角色配音。

<a href="docs/assets/voice-cloning-canvas.png?raw=true"><img src="docs/assets/voice-cloning-canvas.png" width="100%" alt="角色画布中的声音克隆配音节点，已生成的音频下方是音色库和新台词" /></a>

BBTV 0.2.4 内测版 3 实机截图 · [声音克隆与音色库使用说明](https://bbtv.ainivox.cn/docs/voice-cloning/)

<!-- BBTV_ENGINE_CHOICE_START -->
## 选择推理引擎与模型目录

- 只复用已有模型目录时，在「设置 → 模型与引擎 → 引擎」选「BBTV 推理引擎（推荐）」，在配置引导的「共用模型文件夹」选择原有 models 目录。校验并复用已有权重，仅补缺失文件。
- 使用自备 ComfyUI 时，先启动该环境，再选「连接已运行的 ComfyUI」，填写实际服务地址并保存。核对该服务的核心版本、Python 环境、模型搜索目录和所选功能需要的节点。

使用 H3 Image 时，到所选引擎的实际服务地址请求 /object_info/MiniMaxH3ImageConditioning，确认响应包含同名节点。权重齐全但缺少节点时，可切换到已验证支持该节点的 BBTV 配套引擎，继续使用原模型目录。若要保留自备环境，先备份核心版本、Python 依赖和配置，核对插件兼容性后更新到提供该节点的兼容核心。重启所选引擎，复查节点，在 BBTV 刷新模型列表并生成一张图片。
<!-- BBTV_ENGINE_CHOICE_END -->

## 开始使用：下载与安装

### [官网下载 Windows 安装包](https://bbtv.ainivox.cn) · [GitHub 直接下载](https://github.com/BBAIGC/BBTV-AI-Canvas/releases/latest)

1. **安装 BBTV。** 下载 Windows 安装包并完成安装，已有版本可在“关于 BBTV”检查更新。
2. **准备引擎与模型。** 打开[统一资源库](https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx)，提取码 **rpmx**；已有 ComfyUI 和匹配模型可直接复用。
3. **连接本地引擎。** 在设置中选择引擎目录，并参考 [MODELS.md](MODELS.md) 核对所选模型的编码器、VAE 和其他依赖。
4. **开始第一次创作。** 新建项目，导入参考图片，选择模型，输入要求并生成。

[v0.2.91 更新内容](release-notes/0.2.91.md)

[v0.2.9 更新内容](release-notes/0.2.9.md)



**把想法、参考图、分镜和生成结果放进一张无限画布，接着创作。** BBTV 将常用的本地图片、视频与放大流程做成可以直接使用的操作：选择模型、提供参考、写下要求，无需手动搭建 ComfyUI 节点工作流。

**无需购买 API。本地功能永久免费，也没有按次生成费用。** 本地模型在自己的电脑运行，需要适合的硬件、推理引擎和相应模型。

从参考图、剧本到多镜头视频，生成耗时和结果直接显示在画布上。图中两条 15 秒、384 × 672 视频的本机生成记录约为 **6 分 38 秒**和 **7 分 16 秒**；速度会随模型、参数、缓存和硬件变化。

MiniMax H3 在远景、小脸画面中可能出现面部细节失真。可在视频节点的更多菜单中使用**修复人脸**；模型细节恢复和严格身份一致性需按实际结果核对。

<!-- BBTV_TEMPLATE_LIBRARY_START -->
### 模板库：选择流程，替换素材，直接创作

图片编辑、人物姿势迁移、视频人物替换、多参考视频和声音流程，都可以从模板库加入画布。参考素材、连线和参数已经准备好，换成自己的图片或音频，再按需要调整。

![BBTV 模板库实机截图：图片、视频与声音工作流](docs/assets/template-library-0.2.png)

**0.2 内测版支持在模板库直接下载配套素材，后续模板和素材更新可从云端接收，已有素材继续本地复用。** 首次下载由用户确认；网络不便时仍可使用网盘或离线素材包。素材包不含模型权重，缺少模型或 LoRA 时按对应入口准备。截图为实际内测界面，正式软件版本仍以下载页为准。
<!-- BBTV_TEMPLATE_LIBRARY_END -->

<!-- BBTV_LIGHTING_COMPARISON_START -->
### 打光效果：同一参考图的电影光影对照

选中参考图，打开 **更多 → 打光**，调整光线方向、亮度、颜色和智能模式；点击 **准备生成** 后，可选择已配置的本地或云端图像模型。

下面四个结果从左到右依次是 **GPT Image 2.6、MiniMax H3 Image、Qwen Image 2.1 Turbo、Nano Banana 2.1**。本次体验中，本地 MiniMax H3 Image 编辑响应较快；云端 GPT Image 和 Nano Banana 在内容保持、细节处理上各有长处。本次未统一计时，也未做质量评分，结果仅作直观参考。截图为 0.2 内测界面，软件发布状态仍以下载页为准。

![更多菜单中的打光入口与四款模型的电影光影对照](docs/assets/lighting-comparison-menu.png)

![打光控件：方向、亮度、颜色、智能模式及四款模型结果](docs/assets/lighting-comparison-panel.png)
<!-- BBTV_LIGHTING_COMPARISON_END -->

### MiniMax H3 Image 细节增强

**原图与 H3 细节增强** · [手动滑动对比](https://bbtv.ainivox.cn/review/prd4/#image)

<a href="https://bbtv.ainivox.cn/review/prd4/#image"><img src="docs/assets/prd4/compare-original-detail.webp" width="100%" alt="左侧为原图，右侧为 H3 细节增强结果。点图打开手动对比。" /></a>

<details>
<summary>查看这次 H3 细节增强的画布截图与参数</summary>

![MiniMax H3 Image 原生图生图与狗狗细节增强的完整实机截图](docs/assets/prd4/h3-image-detail.png)

在 BBTV 导入 628 × 628 原图，选择 **MiniMax H3 Image · 图生图**，输入「高清放大图像，增加画面细节，消除噪点」，生成 2048 × 2048 结果，再用对比节点检查。该次真实记录为 **6 步、CFG 1、denoise 1、seed 859403524、euler_ancestral / sgm_uniform，259.933 秒**；完整模型输入见[提示词与参数](docs/assets/prd4/parameters.json)。

</details>

![从剧本、镜头提示词到 MiniMax H3 视频的画布创作](docs/assets/story-to-video.png)

从故事构思出发，把剧本、角色、场景、图片提示词和视频结果放在同一张画布上。右侧助手整理创作内容，左侧节点承接素材与结果，创作脉络始终可见。

### MiniMax H3 视频人物替换

让参考照中的人物跟随原片动作。下面的真实样本截取公开舞蹈视频的 3 秒片段，保留紫色光线、镜头以及手、肩和头部动作，换成参考人物的面容、卷发和菱形衬衫。点击原片或结果画面即可播放。

<table align="center">
<tr><th align="center">舞蹈原片</th><th align="center">人物参考照</th><th align="center">替换结果</th></tr>
<tr><td>

https://github.com/user-attachments/assets/92c089b8-68d5-434a-b5f7-4654e32bec2d

</td><td><img src="docs/assets/prd4/reference-woman.jpg" width="260" alt="成年女性参考照" /></td><td>

https://github.com/user-attachments/assets/6eae92d2-15ef-4745-a244-64bcc8225d33

</td></tr>
<tr><td align="center"><a href="docs/assets/prd4/dance-source.mp4">下载原片</a></td><td align="center"><a href="docs/assets/prd4/reference-woman.jpg">下载参考照</a></td><td align="center"><a href="docs/assets/prd4/dance-result.mp4">下载结果</a></td></tr>
</table>

**384 × 672 · 3 秒 · 24 FPS · 原生 20 步 · CFG 1 · seed 912611 · 生成 369.003 秒。** 局部五官仍有变化；这次单人短片未覆盖全身快动作或多人遮挡。[同步播放与完整参数](https://bbtv.ainivox.cn/review/prd4/#dance) · [素材来源与说明](docs/H3图片与视频示例.md)

狗对白的[原 15 秒完整六段稿实测](https://bbtv.ainivox.cn/review/prd4/#dialogue)保留用户原稿、实际原图与原参数，仅固定测试种子。两句台词均完整识别，但「黄果」被识别为同音的「黄国」，部分笑的画面两狗同时张嘴，严格逐字与口型验收仍有限制。[完整提示词与参数](docs/assets/prd4/dialogue-original15.json) · [可复现工作流](docs/assets/prd4/dialogue-original15-graph.json)。此前 6 秒和本轮 8 秒短句样本分别保留，参考图、时长及稿件不同，不作为单变量对照。

### Pi-H3 两步采样 · 星环突围

拦截机从星环的冰块间穿过，远处的舰队逐渐进入画面。MiniMax H3 用 Pi-H3 两步采样生成了这段 3.04 秒的镜头。作者后续在 RTX 5060 Ti 16GB 上复测，生成同规格镜头约需 110 秒。

<img src="docs/assets/pi-h3-star-ring.gif" width="100%" alt="星环突围：拦截机穿过冰块，飞向远处的舰队">

[播放有声原片](https://cdn.jsdelivr.net/gh/BBAIGC/BBTV-AI-Canvas@03204d2/docs/assets/pi-h3-star-ring.mp4)（896 × 512，24 FPS）。在 BBTV 模板库搜索「星环突围」，点「使用模板」即可在画布中查看提示词和采样参数。

以下展示均为作者提供的软件实机截图。

## 从参考素材到完整创作

| 想做什么 | 在 BBTV 中怎么做 |
|---|---|
| 图片生成与编辑 | 使用 Qwen Image、MOSS、Krea、Z-Image 等本地路线，围绕参考图继续创作 |
| 反推与提示词 | 手动开始反推，选择目标模型风格、语言、详细程度与长度；前置提示词可调整和重置 |
| 多图创作 | 多选图片，直接输入共同创作要求，保留素材之间的联系 |
| 视频与分镜 | 整理剧本、角色、场景与镜头，再使用本地 MiniMax H3 生成视频 |
| 图片放大 | 选择 VOSR2、SeedVR2 等路线，逐张或整组处理 |
| 宫格与批量处理 | 切分宫格、选择倍率、排队生成，让结果按组整齐排列 |
| 整理与交付 | 节点分组、复制到其他画布、保存项目、批量导出图片或 ZIP |

支持的具体能力取决于已安装的模型和依赖。各条路线按需配置，可先完成一个功能，再逐步扩展。

### 多角度参考，接着生成视频

围绕同一张人物或产品参考图继续创作，生成多角度视图、切分九宫格，再把选定图片作为视频参考。MiniMax H3 的视频节点可直接播放和逐帧查看，首帧、提示词与生成参数集中在当前节点下方。

![多角度视图、九宫格拆分与 MiniMax H3 视频节点](docs/assets/multi-angle-video.png)

### 从反推提示词到放大与对比

参考图可以连出文本节点，保留反推内容后继续调整、复用。图片生成、高清放大和 A/B 对比沿连线展开，方便把同一思路的不同结果并排检查。

![提示词反推、图片生成、高清放大与对比节点](docs/assets/prompt-upscale-compare.png)

### 图片工具，就在选中素材旁

图片节点提供编辑、反推提示词、高清放大、多角度、角度分离、宫格切分与图层分离入口；更多菜单集中收纳去除背景、灯光、裁剪和对比等工具。具体处理需要相应模型与依赖，可按自己的创作需求安装。

![图片节点工具栏与更多菜单](docs/assets/image-tools.png)

### 画布按自己的习惯整理

批量生成与多图导入可分别选择堆叠、多变体或铺开，也可把结果自动打组。导出水印支持位置与大小设置，水印作用于下载和复制，画布中的原图继续保留。

![画布的图片排列与导出水印设置](docs/assets/canvas-preferences.png)

### 引擎与模型，统一准备

环境页集中显示当前硬件、引擎连接和本地模型资源，支持导入引擎、导入模型、在线下载与刷新检测。已经存在的 ComfyUI 与模型可以复用；下载前先选需要的功能，再按公开清单检查配套依赖。

![本地创作环境、模型列表与资源准备](docs/assets/engine-models.png)

<!-- BBTV_MCP_README_START -->
<a id="agent-control"></a>

## 让 AI 通过 MCP 操作画布

BBTV 提供标准 MCP，让智能体直接操作**正在打开的真实画布**。创建节点、填写提示词、连接素材、选择模型、加入生成队列，都会即时显示在软件里；生成结果也保存在同一画布中。

顶部蓝色控制条显示正在操作的智能体名称，发光光标跟随操作。九档速度从极速到逐步演示，可随时调整或停止后续操作。模型任务是否完成，以节点和队列的实际状态为准。

智能体可先用 `bbtv_live_actions` 发现图片/视频工具栏、画布与节点右键、设置和生成历史，再用 `bbtv_live_invoke` 调用原功能，或在原面板中操作真实控件。高清使用用户选择的实际放大模型和参数，保留原图；不会用普通图片生成代替放大。视频复刻、重拍、图层分离、裁剪、字幕等功能也通过各自原入口执行。

**[下载通用 BBTV MCP Skill](https://bbtv.ainivox.cn/download/bbtv-canvas-mcp-skill.zip)** · [GitHub 备用下载](https://github.com/BBAIGC/BBTV-AI-Canvas/releases/download/v0.2.8/bbtv-canvas-mcp-skill.zip)，交给支持 Skill 的智能体安装。它包含真实画布操作、素材保护、模型选择与任务恢复规则，不含密钥或模型权重；不支持持久 Skill 的产品可在当前对话读取使用。

### 连接 Codex、Claude Code 或其他智能体

1. 启动 BBTV，进入**设置 → MCP**，开启连接。
2. 复制软件提供的 HTTP 或 stdio 配置，添加到智能体的 MCP 设置。
3. 打开目标画布，让智能体先读取状态，再执行创作任务。

Codex、Claude Code 及其他支持标准 MCP 的客户端可接入。豆包需要所用版本提供 MCP 服务连接能力；未提供 MCP 接口的版本无法直接连接。各客户端配置格式可能不同，以软件复制的服务地址、启动命令和连接令牌为准。

**HTTP：** 使用软件给出的本机 `/api/mcp` 地址和连接令牌，支持 Streamable HTTP。服务默认只在本机开放，令牌不要放进提示词、截图或公共仓库。地址示意：

```text
http://127.0.0.1:3210/api/mcp
Authorization: Bearer <软件内复制的连接令牌>
```

**stdio：** 安装包已包含轻量桥接脚本，可使用 BBTV 自带的运行时，无需另外安装 Node.js。配置结构示意如下，路径请使用软件复制的实际值：

```json
{
  "mcpServers": {
    "bbtv": {
      "command": "<BBTV安装目录>/BBTV.exe",
      "args": [
        "--max-old-space-size=128",
        "<BBTV安装目录>/resources/mcp/bbtv-canvas-mcp.cjs",
        "--base-url",
        "http://127.0.0.1:3210"
      ],
      "env": {
        "ELECTRON_RUN_AS_NODE": "1",
        "NODE_OPTIONS": "",
        "BBTV_MCP_TOKEN": "<软件内复制的连接令牌>"
      }
    }
  }
}
```

### 从读取到生成

| 步骤 | MCP 操作 |
|---|---|
| 查看真实窗口与画布 | `bbtv_live_status`、`bbtv_live_read` |
| 查看已配置模型 | `bbtv_live_batch` 中的 `models` 动作 |
| 准备节点与连线 | `bbtv_live_batch`，支持节点别名、编辑、连接、选择和保存 |
| 导入本机素材 | `bbtv_live_import`；指定真实文件，可按目录筛选后逐项导入 |
| 配置云端 API | `bbtv_configure_api`；保存用户提供的连接并读取实际模型目录 |
| 开始生成 | `generate` 先加入可见队列，再用 `queue/start` 开始 |
| 查看图片与其他功能 | `bbtv_live_image` 返回当前节点图片；`bbtv_live_ui` 操作可见控件 |

可以这样交代任务：

> 先读取当前画布和可用模型，把我指定目录中的参考图片导入画布。保留原图，整理角色、场景和分镜，连接好参考后加入生成队列；先让我在画布里查看准备结果。

模型与接口沿用这台电脑的软件配置。需要设置云端 API 时，使用软件提供的专用配置工具输入密钥；工具只返回连接状态与模型信息，不回显已有密钥。不要把密钥写进节点提示词、普通文本动作或公开文档。

`bbtv_configure_api` 的参数包括唯一 `requestId`、连接名称 `name`、接口地址 `baseUrl` 和用户明确提供的 `apiKey`；`purpose` 可选图片、文字、音频或全部，`discover` 控制是否读取接口模型目录。需要更新现有连接时，先确认其 `connectionId` 再指定；手动模型可通过 `models` 保留准确名称与类型。保存由可见软件窗口确认，回执不包含密钥，也不会启动生成。

目录导入由智能体先筛选目录中的真实媒体文件，再逐文件调用 `bbtv_live_import`，为每个文件使用独立 `requestId`。该工具接收普通媒体文件，不把目录路径当成图片，不执行文件，也不会偷偷替换成示例素材。

批量调用可用 `requestId` 防止同一操作重复提交。页面断线或超时后，先检查实际画布，避免重复生成。停止 MCP 会中止后续画布操作；已经提交的模型任务仍应在生成队列中检查或取消。
<!-- BBTV_MCP_README_END -->

## 让智能体协助部署

选择适合自己的方案，把完整提示词发给 [Codex](https://chatgpt.com/codex)、[Claude Code](https://claude.com/product/claude-code)、[豆包工作](https://www.doubao.com/work)、[WorkBuddy](https://www.workbuddy.cn/)、[字节 TRAE](https://www.trae.cn/download)、[MiniMax Code](https://code.minimax.cn/about) 等智能体。智能体会检查本机配置，安装并启动 BBTV，优先在软件内准备引擎和模型，最后在画布上验证一次生成。

### 1. 按电脑配置推荐

先检测硬件与已有资源，再选择适合本机的图片、视频或放大能力。

<details open>
<summary>完整部署提示词</summary>

```text
请在这台 Windows 电脑上安装并实际启动 BBTV 正式版，使用软件内置的引擎和模型下载功能完成本地配置，并在画布上验证一次生成。保留我已有的 ComfyUI、模型、画布与用户设置。
方案：按电脑配置推荐
根据本机显存、内存、磁盘空间和已有模型，从我想做的图片、视频或放大任务中优先选一项。当已有兼容模型足以完成试用时，直接复用。
如果显存或存储不足，说明具体不满足的模型与替代方案，不因为作者电脑能运行就承诺本机也能运行。

1. 核对 Windows 版本、显卡及专用显存、内存和目标盘可用空间，记录已有的 BBTV、ComfyUI 和模型目录。优先复用已安装的可用版本与文件。
2. 尚未安装时，读取官网正式版清单 releases/latest.json，从其中的 urls 下载 Windows 安装器，核对 size 和 SHA256 后运行。安装完成后实际启动 BBTV；已有安装从开始菜单打开。看到首次配置页面或项目主页，核对当前桌面版本。
3. 首次使用点「开始配置」，按引导选择引擎和模型目录。已有 ComfyUI/models 时，在「共用模型文件夹」选原目录：「直连」把新下载也存入该目录，「兼容」会同时读取两处并把新文件写入 BBTV 模型库。已有用户从「设置 → 模型与引擎 → 引擎」进入。只希望复用权重时选「BBTV 推理引擎（推荐）」；明确要连接自备 ComfyUI 时，启动它，选「连接已运行的 ComfyUI」并保存实际地址。
4. 已有可用 BBTV 引擎时不重复下载。首次引导的「配置推理引擎」点「推理引擎下载」，选软件提供的在线来源（如魔搭社区）；在设置中可选「远程下载」。跟进下载、校验和安装，按提示重启并检查引擎状态。
5. 点「继续配置模型」进入「准备模型」，或从「设置 → 模型与引擎 → 模型」进入。按方案选择模型或功能，在「安装详情」核对所需主模型、编码器、VAE、LoRA 和共享组件。用「选择下载」或「开始下载」选择可用在线来源，让软件检测并补齐缺项。已有文件可用「导入模型」，刷新后确认所选模型已就绪。
6. 实际新建画布并运行一次所选功能。文生图可让已就绪的本地模型生成一只白色陶杯；视频用短时长和受支持的低分辨率；放大则导入一张小图。打开结果核对画面、播放或尺寸，并报告模型、生成结果及保存位置。仅看到引擎就绪或下载完成时，继续验证出片。
7. 在线下载失败或持续过慢，先换软件列出的另一可用来源或重试。需要在软件外处理时，引擎按实际桌面版本查询下方兼容清单，用 release.onlineSources、bytes 和 sha256 下载并校验原包，再选「导入引擎包」。模型按公开清单的 fileIds、installRoot 和 installRelativePath 仅补缺失文件，核对大小和 SHA256，再导入。必要时检查已有 ComfyUI 的 extra_model_paths.yaml，保留原权重原位。直链也不可用时才从备用网盘取所需文件。
8. 能操作本机界面时请直接完成上述操作。出现仅我能确认的系统授权或登录时说明具体一步，完成后继续。列出实际安装版本、引擎和模型位置、已复用文件、已验证的结果；未完成的步骤注明现场阻碍。

官网下载：https://bbtv.ainivox.cn/#download
正式版清单：https://bbtv.ainivox.cn/releases/latest.json
安装图解：https://bbtv.ainivox.cn/docs/install-windows/
兼容引擎清单（将 VERSION 换成实际桌面版本）：https://bbtv.ainivox.cn/support/api/public/engine-feed?clientVersion=VERSION
模型及依赖：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-distribution-inventory.json
模型文件直链与校验信息：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-library-published.json
备用模型网盘：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx（提取码：rpmx）
```

</details>

### 2. 轻量部署

按常用功能减少下载；轻量指资源组合更少，不代表适合低显存。

<details open>
<summary>完整部署提示词</summary>

```text
请在这台 Windows 电脑上安装并实际启动 BBTV 正式版，使用软件内置的引擎和模型下载功能完成本地配置，并在画布上验证一次生成。保留我已有的 ComfyUI、模型、画布与用户设置。
方案：轻量部署
只准备我选的一个任务及其缺失依赖。若已说明用途就直接执行；用途不明确时先确认我要生成图片、视频还是放大已有图片。
轻量是相对作者全套减少资源，并不是低显存保证。特别核对视频模型、编码器、VAE 和默认加速 LoRA 的总大小，以及本机可用显存与内存。

1. 核对 Windows 版本、显卡及专用显存、内存和目标盘可用空间，记录已有的 BBTV、ComfyUI 和模型目录。优先复用已安装的可用版本与文件。
2. 尚未安装时，读取官网正式版清单 releases/latest.json，从其中的 urls 下载 Windows 安装器，核对 size 和 SHA256 后运行。安装完成后实际启动 BBTV；已有安装从开始菜单打开。看到首次配置页面或项目主页，核对当前桌面版本。
3. 首次使用点「开始配置」，按引导选择引擎和模型目录。已有 ComfyUI/models 时，在「共用模型文件夹」选原目录：「直连」把新下载也存入该目录，「兼容」会同时读取两处并把新文件写入 BBTV 模型库。已有用户从「设置 → 模型与引擎 → 引擎」进入。只希望复用权重时选「BBTV 推理引擎（推荐）」；明确要连接自备 ComfyUI 时，启动它，选「连接已运行的 ComfyUI」并保存实际地址。
4. 已有可用 BBTV 引擎时不重复下载。首次引导的「配置推理引擎」点「推理引擎下载」，选软件提供的在线来源（如魔搭社区）；在设置中可选「远程下载」。跟进下载、校验和安装，按提示重启并检查引擎状态。
5. 点「继续配置模型」进入「准备模型」，或从「设置 → 模型与引擎 → 模型」进入。按方案选择模型或功能，在「安装详情」核对所需主模型、编码器、VAE、LoRA 和共享组件。用「选择下载」或「开始下载」选择可用在线来源，让软件检测并补齐缺项。已有文件可用「导入模型」，刷新后确认所选模型已就绪。
6. 实际新建画布并运行一次所选功能。文生图可让已就绪的本地模型生成一只白色陶杯；视频用短时长和受支持的低分辨率；放大则导入一张小图。打开结果核对画面、播放或尺寸，并报告模型、生成结果及保存位置。仅看到引擎就绪或下载完成时，继续验证出片。
7. 在线下载失败或持续过慢，先换软件列出的另一可用来源或重试。需要在软件外处理时，引擎按实际桌面版本查询下方兼容清单，用 release.onlineSources、bytes 和 sha256 下载并校验原包，再选「导入引擎包」。模型按公开清单的 fileIds、installRoot 和 installRelativePath 仅补缺失文件，核对大小和 SHA256，再导入。必要时检查已有 ComfyUI 的 extra_model_paths.yaml，保留原权重原位。直链也不可用时才从备用网盘取所需文件。
8. 能操作本机界面时请直接完成上述操作。出现仅我能确认的系统授权或登录时说明具体一步，完成后继续。列出实际安装版本、引擎和模型位置、已复用文件、已验证的结果；未完成的步骤注明现场阻碍。

官网下载：https://bbtv.ainivox.cn/#download
正式版清单：https://bbtv.ainivox.cn/releases/latest.json
安装图解：https://bbtv.ainivox.cn/docs/install-windows/
兼容引擎清单（将 VERSION 换成实际桌面版本）：https://bbtv.ainivox.cn/support/api/public/engine-feed?clientVersion=VERSION
模型及依赖：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-distribution-inventory.json
模型文件直链与校验信息：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-library-published.json
备用模型网盘：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx（提取码：rpmx）
```

</details>

### 3. 作者全量配置

按作者资源清单准备完整功能，先核对本机空间与硬件差异。

<details open>
<summary>完整部署提示词</summary>

```text
请在这台 Windows 电脑上安装并实际启动 BBTV 正式版，使用软件内置的引擎和模型下载功能完成本地配置，并在画布上验证一次生成。保留我已有的 ComfyUI、模型、画布与用户设置。
方案：作者全量配置
对照作者公开清单与「准备模型」中的「全量下载」视图，统计已就绪项目、缺项、预计下载量和磁盘空间。分批补齐图片、视频、编辑和放大配套，共享文件只下载一次，每批用对应功能试跑。
完整资源数量不等于本机能同时加载。按我的硬件选择精度、分辨率和资源释放策略；作者硬件仅作参考，不把所有模型强行常驻显存。

1. 核对 Windows 版本、显卡及专用显存、内存和目标盘可用空间，记录已有的 BBTV、ComfyUI 和模型目录。优先复用已安装的可用版本与文件。
2. 尚未安装时，读取官网正式版清单 releases/latest.json，从其中的 urls 下载 Windows 安装器，核对 size 和 SHA256 后运行。安装完成后实际启动 BBTV；已有安装从开始菜单打开。看到首次配置页面或项目主页，核对当前桌面版本。
3. 首次使用点「开始配置」，按引导选择引擎和模型目录。已有 ComfyUI/models 时，在「共用模型文件夹」选原目录：「直连」把新下载也存入该目录，「兼容」会同时读取两处并把新文件写入 BBTV 模型库。已有用户从「设置 → 模型与引擎 → 引擎」进入。只希望复用权重时选「BBTV 推理引擎（推荐）」；明确要连接自备 ComfyUI 时，启动它，选「连接已运行的 ComfyUI」并保存实际地址。
4. 已有可用 BBTV 引擎时不重复下载。首次引导的「配置推理引擎」点「推理引擎下载」，选软件提供的在线来源（如魔搭社区）；在设置中可选「远程下载」。跟进下载、校验和安装，按提示重启并检查引擎状态。
5. 点「继续配置模型」进入「准备模型」，或从「设置 → 模型与引擎 → 模型」进入。按方案选择模型或功能，在「安装详情」核对所需主模型、编码器、VAE、LoRA 和共享组件。用「选择下载」或「开始下载」选择可用在线来源，让软件检测并补齐缺项。已有文件可用「导入模型」，刷新后确认所选模型已就绪。
6. 实际新建画布并运行一次所选功能。文生图可让已就绪的本地模型生成一只白色陶杯；视频用短时长和受支持的低分辨率；放大则导入一张小图。打开结果核对画面、播放或尺寸，并报告模型、生成结果及保存位置。仅看到引擎就绪或下载完成时，继续验证出片。
7. 在线下载失败或持续过慢，先换软件列出的另一可用来源或重试。需要在软件外处理时，引擎按实际桌面版本查询下方兼容清单，用 release.onlineSources、bytes 和 sha256 下载并校验原包，再选「导入引擎包」。模型按公开清单的 fileIds、installRoot 和 installRelativePath 仅补缺失文件，核对大小和 SHA256，再导入。必要时检查已有 ComfyUI 的 extra_model_paths.yaml，保留原权重原位。直链也不可用时才从备用网盘取所需文件。
8. 能操作本机界面时请直接完成上述操作。出现仅我能确认的系统授权或登录时说明具体一步，完成后继续。列出实际安装版本、引擎和模型位置、已复用文件、已验证的结果；未完成的步骤注明现场阻碍。

官网下载：https://bbtv.ainivox.cn/#download
正式版清单：https://bbtv.ainivox.cn/releases/latest.json
安装图解：https://bbtv.ainivox.cn/docs/install-windows/
兼容引擎清单（将 VERSION 换成实际桌面版本）：https://bbtv.ainivox.cn/support/api/public/engine-feed?clientVersion=VERSION
模型及依赖：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-distribution-inventory.json
模型文件直链与校验信息：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-library-published.json
备用模型网盘：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx（提取码：rpmx）
```

</details>

“轻量”指只下载需要的功能和依赖，并不意味着所有低显存电脑都能运行。


## 作者设备与速度参考

作者电脑：i7-12700KF · 64 GB 内存 · RTX 5060 Ti 16 GB。以下是这台设备已有成功任务的记录，模型加载、步数与缓存状态没有统一，不能作为同条件性能比较。

| 功能与模型 | 输出与条件 | 历史记录耗时 |
|---|---|---|
| 图片 · Qwen Image 2.1 Turbo | 1024 × 1824，8 步；20 次记录 | 约 10.5～19.4 秒 |
| 视频 · MiniMax H3 | 15 秒视频，480 × 640 或 480 × 864；7 次记录 | 约 7.9～18.4 分钟 |
| 放大 · VOSR2 | 约 683 方图放大 4 倍，输出约 2732 × 2732；9 次记录 | 约 20.0～49.3 秒 |
| 放大 · VOSR2 | 最长边 4048，输出 4048 × 2699；1 次记录 | 约 32.5 秒 |

作者日常口述参考为 H3 的 15 秒视频约 10 分钟、VOSR2 到 4K 约 20～30 秒、近 1K 图片十多秒；这些口述没有固定全部参数，实际运行可能更慢。普通 Qwen Image 2.1 与 Turbo 的耗时不能混用。公开的精选记录见 [性能记录](docs/performance-reference.json)。

## 模型下载与空间

[统一资源库](https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx) · 提取码 **rpmx**

| 资源层 | 文件数 | 文件合计 |
|---|---:|---:|
| 基础必需组合 | 20 | 76.30 GB |
| 可选扩展 | 120 | 275.09 GB |
| 当前资源清单合计 | 144 | 356.26 GB |

这是作者资源库的分层，并非安装 BBTV 必须一次下载全部文件。按功能计算所需资源，预留下载、解压和运行缓存空间；共用权重只保存一份。

## 自己选择云端服务

需要云端模型时，可以在接口设置里填写自己的服务地址、API Key 和模型，按服务支持的兼容协议自行接入。图片与文字模型可分别配置，服务由自己选择，没有平台绑定。本地路线继续独立使用；云端费用与可用能力由所选服务决定。

## 更新与交流

软件启动时检查新版本，发现更新后可在“关于 BBTV”查看更新内容并下载安装；运行期间每小时继续检查。正在输入或操作弹窗时，启动更新提示会稍后显示。

“关于 BBTV”集中显示应用版本、推理环境、更新入口与最近更新记录，便于检查当前安装状态。

![关于 BBTV、推理环境与版本更新](docs/assets/about-updates.png)

GitHub 从 **0.1.53** 起保留最近 **8 个稳定版本**的安装包及其校验配套文件。发布第 9 个稳定版后才清理最旧安装包，历史 Release 页面、标签和更新说明继续保留；预发布、草稿、引擎与模型资源不在清理范围内。

内测反馈与使用交流：

<img src="docs/assets/bbtv-qq-group.jpg" width="320" alt="BBTV 内测交流群二维码" />

## 致谢与第三方声明

感谢抖音创作者 [@🌈](https://www.douyin.com/user/MS4wLjABAAAAAhuYCbGqwDkhJg0Ar_oPMn6KehdmEI6-IS_Mqq0Flpo) 分享原版室内提示词生成器，BBTV 的室内提示词功能参考了其参数设计与生成逻辑。

本地推理使用 ComfyUI 及相应模型生态，感谢相关项目与模型作者。

本仓库提供安装包索引、使用文档和版本说明，程序源码未在此仓库发布。第三方组件的许可证与声明保留在 [NOTICE.md](NOTICE.md) 及 [LICENSES](LICENSES/open-canvas-MIT.txt)。模型与第三方组件各自适用其原许可证。

BBTV剪辑向所有用户免费开放，永不收费。我们会在原作基础上持续优化、更新功能，后续版本同样免费。

BBTV剪辑 0.2.6 基于 [Concat](https://github.com/jub0t/Concat) 完整原生源码开发，原作者为 Jareer Abdullah 与 Concat 贡献者，遵循 AGPL-3.0-or-later。[下载本版完整对应源码 ZIP](https://bbtv.ainivox.cn/editor/source/BBTV-Editor-0.2.6-source.zip?build=20261121-final)，或查看[来源、许可与构建材料说明](docs/BBTV剪辑-开源来源与源码.md)。保留原版权与第三方归属，其他独立组件遵循各自许可。


