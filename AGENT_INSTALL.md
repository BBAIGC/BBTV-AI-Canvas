# 让智能体协助安装 BBTV

[官方网站](https://bbtv.ainivox.cn) · [模型与依赖](MODELS.md)

选择一套方案，将代码块内的完整内容发给 [Codex](https://chatgpt.com/codex)、[Claude Code](https://claude.com/product/claude-code)、[豆包工作](https://www.doubao.com/work)、[WorkBuddy](https://www.workbuddy.cn/)、[字节 TRAE](https://www.trae.cn/download)、[MiniMax Code](https://code.minimax.cn/about) 等可以操作本机的智能体。智能体会检查硬件和已有模型，安装并启动 BBTV，从软件内准备引擎与模型，再在画布上验证一次生成。在线下载和直链都不可用时，可使用备用网盘。

<!-- BBTV_ENGINE_CHOICE_START -->
## 选择推理引擎与模型目录

- 只复用已有模型目录时，在「设置 → 模型与引擎 → 引擎」选「BBTV 推理引擎（推荐）」，在配置引导的「共用模型文件夹」选择原有 models 目录。校验并复用已有权重，仅补缺失文件。
- 使用自备 ComfyUI 时，先启动该环境，再选「连接已运行的 ComfyUI」，填写实际服务地址并保存。核对该服务的核心版本、Python 环境、模型搜索目录和所选功能需要的节点。

使用 H3 Image 时，到所选引擎的实际服务地址请求 /object_info/MiniMaxH3ImageConditioning，确认响应包含同名节点。权重齐全但缺少节点时，可切换到已验证支持该节点的 BBTV 配套引擎，继续使用原模型目录。若要保留自备环境，先备份核心版本、Python 依赖和配置，核对插件兼容性后更新到提供该节点的兼容核心。重启所选引擎，复查节点，在 BBTV 刷新模型列表并生成一张图片。
<!-- BBTV_ENGINE_CHOICE_END -->

## 按电脑配置推荐

先检测硬件与已有资源，再选择适合本机的图片、视频或放大能力。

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

## 轻量部署

按常用功能减少下载；轻量指资源组合更少，不代表适合低显存。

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

## 作者全量配置

按作者资源清单准备完整功能，先核对本机空间与硬件差异。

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

