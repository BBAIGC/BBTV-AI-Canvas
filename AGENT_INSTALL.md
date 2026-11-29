# 让智能体协助安装 BBTV

[官方网站](https://bbtv.ainivox.cn) · [模型与依赖](MODELS.md)

选择一套方案，将代码块内的完整内容发给 [Codex](https://chatgpt.com/codex)、[Claude Code](https://claude.com/product/claude-code)、[豆包工作](https://www.doubao.com/work)、[WorkBuddy](https://www.workbuddy.cn/)、[字节 TRAE](https://www.trae.cn/download)、[MiniMax Code](https://code.minimax.cn/about) 等可以检查本机文件与运行环境的智能体。三种方案都先核对实际硬件和已存在的 ComfyUI，保留原有模型、项目与设置。网盘下载可能需要本人登录或提供已下载的本地压缩包。

## 按电脑配置推荐

先检测硬件与已有资源，再选择适合本机的图片、视频或放大能力。

```text
请协助我在这台 Windows 电脑上配置 BBTV 本地推理引擎与模型。按下列目标执行实际检查和部署，保留现有 ComfyUI、模型、画布与用户设置。
方案：按电脑配置推荐
1. 优先根据这台电脑的实际显存、内存和磁盘空间推荐组合；先完成可运行的最小闭环，再按我的用途逐项增加功能。
2. 如果显存或存储不足，说明具体不满足的模型与替代方案，不因为作者电脑能运行就承诺本机也能运行。

共同执行要求：
1. 先按“01-软件包 → 02-推理引擎 → 03-基础模型”准备常用本地能力；其他模型按软件提示下载“04-可选扩展”内对应真实权重文件夹并直接拖入 BBTV。共享组件位于各功能的“00-共享配套”，已匹配文件只需一份，不重复下载。再检测本机 Windows、CPU、内存、GPU、可用显存、驱动和目标磁盘空间，不用作者配置代替实际硬件。
2. 如果尚未安装 BBTV，只从官网或官方 GitHub Releases 获取 Windows 二进制安装器，核对版本和校验值后安装；GitHub 是安装包与使用文档入口，不要求克隆源码或在本机编译。
3. 定位已有 ComfyUI（包括便携版、整合包和独立 Python 环境）、extra_model_paths.yaml、BBTV 引擎与模型目录。先检查常见安装位置和用户指定目录，再按实际证据扩大查找；不要全盘读取无关文件。
4. 已有可用 BBTV 引擎时不重复下载。需要安装引擎时，若当前软件提供“在线下载安装”，优先在首次引导或设置的“引擎”页使用魔搭社区来源；没有该按钮的版本，从下面的魔搭直链下载完整 ZIP，核对字节数和 SHA256 后拖入画布或选择“导入引擎包”。保留单个 ZIP，不改名成其他格式、不拆分分卷、不手动覆盖运行中的引擎。在线获取失败或持续过慢时，提供百度网盘备用入口和提取码，由我选择继续等待或改用网盘；网盘下载完成后仍按同一清单校验并导入。
5. “01-软件包”“02-推理引擎”分别提供程序与引擎；“03-基础模型”包含 Krea 2、H3 视频、VOSR2 等常用配套，需满足实际硬件条件。“04-可选扩展”按功能和模型存放权重，所选模型还可能依赖基础包或其他功能的共享组件。根据软件缺项提示与对应文件夹配套清单补齐，仅下载缺失文件；基础资源不等于所有扩展模型配套已完整。
6. 复用已存在且匹配的模型文件，按公开清单核对大小与 SHA256，不能只凭名称判断；名称不同但哈希一致的文件也是可复用资源。检查并使用 extra_model_paths.yaml；如果 BBTV 需要清单指定的模型名称，可采用文件联接或额外路径配置满足别名，保留原权重原位，不搬移、不重复下载。仅下载缺失且适合本机的资源，图片、视频、文本编码器、VAE、LoRA 和放大模型必须按依赖配套，不把包名当作已完整可用的证据。 用户主动拖入下载的模型包时，按清单校验后归位：同盘移动，跨盘校验复制成功再移除该下载源；已有 ComfyUI 或 Ollama 模型仍可原位复用，不搬移既有环境。
7. 按资源清单的 installRoot 和 installRelativePath 分流安装，不将基础/可选、功能分类或旧“模型库”目录整层嵌入 models。新旧包目录都支持识别；Ollama 必须保留 manifest、所有 blob 与图像投影器完整引用。导入模型后刷新检测，无需重启应用；导入引擎时依界面提示重启。遵守每个模型各自许可。
8. 先给出本机适合的功能组合、所需磁盘空间与缺失资源，再部署已选择的组合。不要覆盖同名模型或删除现有环境；修改配置前保留可恢复备份，不强制迁移已有模型。
9. 按所选功能从模型清单取得 fileIds、安装目标、字节数和 SHA256。先检查本地已有文件，再用相同 SHA256 和字节数查公开下载清单。优先选择可访问的魔搭固定版本直链，支持续传的文件先下载到临时位置，校验完整文件后再归位。若文件已撤回或不可访问，改用清单列出的可用作者来源或百度网盘对应文件夹。百度网盘分享页用于打开目录，百度网盘需要登录时由我操作。可直接导入已下载的本地文件、文件夹或 ZIP。
10. 部署后检查核心依赖、模型文件与本地推理服务。启动 BBTV，在设置的本地引擎中选择正确目录，保存配置并按需重启；分别验证引擎连通、模型列表和对应功能是否可用。未经我选择，不调用收费云端接口。
11. 最后列出实际使用的路径、复用与新增文件、验证结果和仍缺少的资源；失败时保留成功部分，说明下一步，不把未验证的功能标为成功。

官方网站：https://bbtv.ainivox.cn
安装包与使用文档：https://github.com/BBAIGC/BBTV-AI-Canvas
模型清单：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-distribution-inventory.json
已公开文件直链清单：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-library-published.json
魔搭基础模型：https://modelscope.cn/models/BBAIGC/bbtv-basic-models
魔搭扩展与 3D 模型：https://modelscope.cn/models/BBAIGC/bbtv-model-library
推理引擎 · 魔搭直链：https://modelscope.cn/models/BBAIGC/bbtv-engine/resolve/e7505ea2d07f17544225bfa966c9b59e82ab0899/BBTV-Engine-0.1.18-Windows-x64.zip
引擎文件：BBTV-Engine-0.1.18-Windows-x64.zip
引擎字节数：4872523089
引擎 SHA256：0095404efa405db16b332c159256e8a3becad4f639212214e674a9fbce323d64
引擎百度网盘备用：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx#list/path=%2FBBTV%E6%9B%B4%E6%96%B0%E8%B5%84%E6%BA%90%E5%BA%93%2FBBTV%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E%2B%E5%85%A8%E9%87%8F%E6%A8%A1%E5%9E%8B%2F02-%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E&vmode=list（提取码：rpmx）
模型资源：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx（提取码：rpmx）
作者电脑：i7-12700KF · 64 GB 内存 · RTX 5060 Ti 16 GB
```

## 轻量部署

按常用功能减少下载；轻量指资源组合更少，不代表适合低显存。

```text
请协助我在这台 Windows 电脑上配置 BBTV 本地推理引擎与模型。按下列目标执行实际检查和部署，保留现有 ComfyUI、模型、画布与用户设置。
方案：轻量部署
1. 先询问我主要需要图片生成、视频生成还是图片放大，只部署选定功能和必须的配套依赖，不把作者完整模型库全部下载。
2. 轻量是相对作者全套减少资源，并不是低显存保证。特别核对视频模型、编码器、VAE 和默认加速 LoRA 的总大小，以及本机可用显存与内存。

共同执行要求：
1. 先按“01-软件包 → 02-推理引擎 → 03-基础模型”准备常用本地能力；其他模型按软件提示下载“04-可选扩展”内对应真实权重文件夹并直接拖入 BBTV。共享组件位于各功能的“00-共享配套”，已匹配文件只需一份，不重复下载。再检测本机 Windows、CPU、内存、GPU、可用显存、驱动和目标磁盘空间，不用作者配置代替实际硬件。
2. 如果尚未安装 BBTV，只从官网或官方 GitHub Releases 获取 Windows 二进制安装器，核对版本和校验值后安装；GitHub 是安装包与使用文档入口，不要求克隆源码或在本机编译。
3. 定位已有 ComfyUI（包括便携版、整合包和独立 Python 环境）、extra_model_paths.yaml、BBTV 引擎与模型目录。先检查常见安装位置和用户指定目录，再按实际证据扩大查找；不要全盘读取无关文件。
4. 已有可用 BBTV 引擎时不重复下载。需要安装引擎时，若当前软件提供“在线下载安装”，优先在首次引导或设置的“引擎”页使用魔搭社区来源；没有该按钮的版本，从下面的魔搭直链下载完整 ZIP，核对字节数和 SHA256 后拖入画布或选择“导入引擎包”。保留单个 ZIP，不改名成其他格式、不拆分分卷、不手动覆盖运行中的引擎。在线获取失败或持续过慢时，提供百度网盘备用入口和提取码，由我选择继续等待或改用网盘；网盘下载完成后仍按同一清单校验并导入。
5. “01-软件包”“02-推理引擎”分别提供程序与引擎；“03-基础模型”包含 Krea 2、H3 视频、VOSR2 等常用配套，需满足实际硬件条件。“04-可选扩展”按功能和模型存放权重，所选模型还可能依赖基础包或其他功能的共享组件。根据软件缺项提示与对应文件夹配套清单补齐，仅下载缺失文件；基础资源不等于所有扩展模型配套已完整。
6. 复用已存在且匹配的模型文件，按公开清单核对大小与 SHA256，不能只凭名称判断；名称不同但哈希一致的文件也是可复用资源。检查并使用 extra_model_paths.yaml；如果 BBTV 需要清单指定的模型名称，可采用文件联接或额外路径配置满足别名，保留原权重原位，不搬移、不重复下载。仅下载缺失且适合本机的资源，图片、视频、文本编码器、VAE、LoRA 和放大模型必须按依赖配套，不把包名当作已完整可用的证据。 用户主动拖入下载的模型包时，按清单校验后归位：同盘移动，跨盘校验复制成功再移除该下载源；已有 ComfyUI 或 Ollama 模型仍可原位复用，不搬移既有环境。
7. 按资源清单的 installRoot 和 installRelativePath 分流安装，不将基础/可选、功能分类或旧“模型库”目录整层嵌入 models。新旧包目录都支持识别；Ollama 必须保留 manifest、所有 blob 与图像投影器完整引用。导入模型后刷新检测，无需重启应用；导入引擎时依界面提示重启。遵守每个模型各自许可。
8. 先给出本机适合的功能组合、所需磁盘空间与缺失资源，再部署已选择的组合。不要覆盖同名模型或删除现有环境；修改配置前保留可恢复备份，不强制迁移已有模型。
9. 按所选功能从模型清单取得 fileIds、安装目标、字节数和 SHA256。先检查本地已有文件，再用相同 SHA256 和字节数查公开下载清单。优先选择可访问的魔搭固定版本直链，支持续传的文件先下载到临时位置，校验完整文件后再归位。若文件已撤回或不可访问，改用清单列出的可用作者来源或百度网盘对应文件夹。百度网盘分享页用于打开目录，百度网盘需要登录时由我操作。可直接导入已下载的本地文件、文件夹或 ZIP。
10. 部署后检查核心依赖、模型文件与本地推理服务。启动 BBTV，在设置的本地引擎中选择正确目录，保存配置并按需重启；分别验证引擎连通、模型列表和对应功能是否可用。未经我选择，不调用收费云端接口。
11. 最后列出实际使用的路径、复用与新增文件、验证结果和仍缺少的资源；失败时保留成功部分，说明下一步，不把未验证的功能标为成功。

官方网站：https://bbtv.ainivox.cn
安装包与使用文档：https://github.com/BBAIGC/BBTV-AI-Canvas
模型清单：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-distribution-inventory.json
已公开文件直链清单：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-library-published.json
魔搭基础模型：https://modelscope.cn/models/BBAIGC/bbtv-basic-models
魔搭扩展与 3D 模型：https://modelscope.cn/models/BBAIGC/bbtv-model-library
推理引擎 · 魔搭直链：https://modelscope.cn/models/BBAIGC/bbtv-engine/resolve/e7505ea2d07f17544225bfa966c9b59e82ab0899/BBTV-Engine-0.1.18-Windows-x64.zip
引擎文件：BBTV-Engine-0.1.18-Windows-x64.zip
引擎字节数：4872523089
引擎 SHA256：0095404efa405db16b332c159256e8a3becad4f639212214e674a9fbce323d64
引擎百度网盘备用：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx#list/path=%2FBBTV%E6%9B%B4%E6%96%B0%E8%B5%84%E6%BA%90%E5%BA%93%2FBBTV%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E%2B%E5%85%A8%E9%87%8F%E6%A8%A1%E5%9E%8B%2F02-%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E&vmode=list（提取码：rpmx）
模型资源：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx（提取码：rpmx）
作者电脑：i7-12700KF · 64 GB 内存 · RTX 5060 Ti 16 GB
```

## 作者全量配置

按作者资源清单准备完整功能，先核对本机空间与硬件差异。

```text
请协助我在这台 Windows 电脑上配置 BBTV 本地推理引擎与模型。按下列目标执行实际检查和部署，保留现有 ComfyUI、模型、画布与用户设置。
方案：作者全量配置
1. 以作者公开清单为目标逐项核对图片、视频、编辑、放大与配套资源；先统计整套下载和解压空间，列明现有文件可复用的部分。
2. 完整资源数量不等于本机能同时加载。按我的硬件选择精度、分辨率和资源释放策略；作者硬件仅作参考，不把所有模型强行常驻显存。

共同执行要求：
1. 先按“01-软件包 → 02-推理引擎 → 03-基础模型”准备常用本地能力；其他模型按软件提示下载“04-可选扩展”内对应真实权重文件夹并直接拖入 BBTV。共享组件位于各功能的“00-共享配套”，已匹配文件只需一份，不重复下载。再检测本机 Windows、CPU、内存、GPU、可用显存、驱动和目标磁盘空间，不用作者配置代替实际硬件。
2. 如果尚未安装 BBTV，只从官网或官方 GitHub Releases 获取 Windows 二进制安装器，核对版本和校验值后安装；GitHub 是安装包与使用文档入口，不要求克隆源码或在本机编译。
3. 定位已有 ComfyUI（包括便携版、整合包和独立 Python 环境）、extra_model_paths.yaml、BBTV 引擎与模型目录。先检查常见安装位置和用户指定目录，再按实际证据扩大查找；不要全盘读取无关文件。
4. 已有可用 BBTV 引擎时不重复下载。需要安装引擎时，若当前软件提供“在线下载安装”，优先在首次引导或设置的“引擎”页使用魔搭社区来源；没有该按钮的版本，从下面的魔搭直链下载完整 ZIP，核对字节数和 SHA256 后拖入画布或选择“导入引擎包”。保留单个 ZIP，不改名成其他格式、不拆分分卷、不手动覆盖运行中的引擎。在线获取失败或持续过慢时，提供百度网盘备用入口和提取码，由我选择继续等待或改用网盘；网盘下载完成后仍按同一清单校验并导入。
5. “01-软件包”“02-推理引擎”分别提供程序与引擎；“03-基础模型”包含 Krea 2、H3 视频、VOSR2 等常用配套，需满足实际硬件条件。“04-可选扩展”按功能和模型存放权重，所选模型还可能依赖基础包或其他功能的共享组件。根据软件缺项提示与对应文件夹配套清单补齐，仅下载缺失文件；基础资源不等于所有扩展模型配套已完整。
6. 复用已存在且匹配的模型文件，按公开清单核对大小与 SHA256，不能只凭名称判断；名称不同但哈希一致的文件也是可复用资源。检查并使用 extra_model_paths.yaml；如果 BBTV 需要清单指定的模型名称，可采用文件联接或额外路径配置满足别名，保留原权重原位，不搬移、不重复下载。仅下载缺失且适合本机的资源，图片、视频、文本编码器、VAE、LoRA 和放大模型必须按依赖配套，不把包名当作已完整可用的证据。 用户主动拖入下载的模型包时，按清单校验后归位：同盘移动，跨盘校验复制成功再移除该下载源；已有 ComfyUI 或 Ollama 模型仍可原位复用，不搬移既有环境。
7. 按资源清单的 installRoot 和 installRelativePath 分流安装，不将基础/可选、功能分类或旧“模型库”目录整层嵌入 models。新旧包目录都支持识别；Ollama 必须保留 manifest、所有 blob 与图像投影器完整引用。导入模型后刷新检测，无需重启应用；导入引擎时依界面提示重启。遵守每个模型各自许可。
8. 先给出本机适合的功能组合、所需磁盘空间与缺失资源，再部署已选择的组合。不要覆盖同名模型或删除现有环境；修改配置前保留可恢复备份，不强制迁移已有模型。
9. 按所选功能从模型清单取得 fileIds、安装目标、字节数和 SHA256。先检查本地已有文件，再用相同 SHA256 和字节数查公开下载清单。优先选择可访问的魔搭固定版本直链，支持续传的文件先下载到临时位置，校验完整文件后再归位。若文件已撤回或不可访问，改用清单列出的可用作者来源或百度网盘对应文件夹。百度网盘分享页用于打开目录，百度网盘需要登录时由我操作。可直接导入已下载的本地文件、文件夹或 ZIP。
10. 部署后检查核心依赖、模型文件与本地推理服务。启动 BBTV，在设置的本地引擎中选择正确目录，保存配置并按需重启；分别验证引擎连通、模型列表和对应功能是否可用。未经我选择，不调用收费云端接口。
11. 最后列出实际使用的路径、复用与新增文件、验证结果和仍缺少的资源；失败时保留成功部分，说明下一步，不把未验证的功能标为成功。

官方网站：https://bbtv.ainivox.cn
安装包与使用文档：https://github.com/BBAIGC/BBTV-AI-Canvas
模型清单：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-distribution-inventory.json
已公开文件直链清单：https://raw.githubusercontent.com/BBAIGC/BBTV-AI-Canvas/main/docs/model-library-published.json
魔搭基础模型：https://modelscope.cn/models/BBAIGC/bbtv-basic-models
魔搭扩展与 3D 模型：https://modelscope.cn/models/BBAIGC/bbtv-model-library
推理引擎 · 魔搭直链：https://modelscope.cn/models/BBAIGC/bbtv-engine/resolve/e7505ea2d07f17544225bfa966c9b59e82ab0899/BBTV-Engine-0.1.18-Windows-x64.zip
引擎文件：BBTV-Engine-0.1.18-Windows-x64.zip
引擎字节数：4872523089
引擎 SHA256：0095404efa405db16b332c159256e8a3becad4f639212214e674a9fbce323d64
引擎百度网盘备用：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx#list/path=%2FBBTV%E6%9B%B4%E6%96%B0%E8%B5%84%E6%BA%90%E5%BA%93%2FBBTV%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E%2B%E5%85%A8%E9%87%8F%E6%A8%A1%E5%9E%8B%2F02-%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E&vmode=list（提取码：rpmx）
模型资源：https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx（提取码：rpmx）
作者电脑：i7-12700KF · 64 GB 内存 · RTX 5060 Ti 16 GB
```

