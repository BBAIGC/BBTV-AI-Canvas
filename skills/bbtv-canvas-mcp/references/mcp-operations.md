# MCP 操作参考

仅在相应任务需要时读取本节。示例的 `name` 与 `arguments` 是 `tools/call` 的参数对象，替换实际 ID、模型和用户内容后再调用；以目标宿主返回的 JSON Schema 为准。

## 连接与版本识别

BBTV“设置 → MCP”提供实际连接配置。支持 HTTP 的客户端使用其中地址与 Authorization 配置；需要标准输入输出桥的客户端使用随软件提供的 `resources/mcp/bbtv-canvas-mcp.cjs`，支持 `--base-url` 和 `--token-file`，实际路径由安装位置和设置配置决定。不要下载未知桥、猜固定端口或在文档中固化某台电脑的路径。

初始化 `clientInfo.name` 填真实智能体名，如 `Codex`、`Claude Code` 或 `MiniMax`。先检查初始化回执及 `tools/list`，再调用 `bbtv_live_status`。0.2服务的初始化 `serverInfo.version` 为软件版本，状态含 `applicationVersion`、`featureVersion:2`、`minimumFeatureVersion:"0.2.0"`；动作发现含 `version:2` 与 `minimumVersion:"0.2.0"`。Skill 包中的 `bbtv-version.json` 同时记录 `skillVersion` 与 `bbtvVersion`，只用于识别文档包版本，不能证明宿主已更新。

在「设置 → MCP」看到 Skill 版本旁有红点时，点击版本文字或「下载 MCP Skill」。BBTV 会打开下载文件夹。解压 ZIP 后读取 `bbtv-version.json` 的 `skillVersion`，再将完整文件夹导入智能体。早期导出的无版本包显示为 0.0.1。

每次建立新连接，若宿主可设置初始化元数据，可将已安装 Skill 的版本填进 `_meta["bbtv/skillVersion"]`，从回执 `_meta["bbtv/skill"]` 读取结果。其他客户端在 `tools/list` 找到 `bbtv_skill_update_status` 后传 `{"installedVersion":"0.0.5"}`，按本机技能的实际版本替换号码。缺少版本时先读取安装包中的元数据。

返回 `update-available` 时，相应 ZIP 已与官网发行清单核对，下载后仍须比对实际字节数、SHA-256 和包内版本。只有宿主有受支持的技能安装入口、已有明确更新授权且可保留自定义内容时，才可安装并回读版本。其他情况下把已验证的版本和下载地址交给用户。校验失败、离线、版本不兼容或现有版本更新时保留原有技能。旧 BBTV 缺少更新工具时，仍可在 BBTV「设置 → MCP」查看新版本。

```json
{"name":"bbtv_live_control","arguments":{"clientId":"实际可见窗口ID","operation":"begin","agentName":"Codex"}}
```

`bbtv_live_read` 默认给出当前画布摘要；指定 `nodeIds` 可读取完整输入。每轮写前确认目标 `canvasId`，用户可能已切换画布。没有可见客户端时停止，不通过数据库或后台 API 绕过可见窗口要求。

任务期间维持同一次控制，等待和思考不重复 `end/begin`。空闲时控制标志会隐藏，下一次真实调用可继续；进行中的调用不因等待失效。用户主动停止、窗口断开或软件重启后，旧任务控制不能继续使用。全部完成或交接前：

```json
{"name":"bbtv_live_control","arguments":{"clientId":"实际可见窗口ID","operation":"end"}}
```

兼容策略：版本字段缺失时按旧宿主处理；即使服务版本够新，也核对目标窗口动作的 `available/reason`，旧窗口可能尚未接入新处理器。没有某工具或动作时不能发送未知操作后假定执行；使用已发现的原面板入口与 `bbtv_live_ui`，或明确说明需要新版。`open` 只打开面板，`dispatched` 只表示原入口已调用，必须读回界面或任务结果。

## 模板与素材状态

以下是0.2动作，均通过已发现的 `bbtv_live_invoke` 调用。旧宿主缺少时，不用普通节点写操作伪装“已从模板库实例化”；可以操作其真实可见模板界面，无法可靠定位则说明版本缺口。

| 动作 | `params` | 实际行为 |
| --- | --- | --- |
| `template.open` | `{}` | 打开原模板库面板，随后读UI快照 |
| `template.list` | `query? / category? / templateId?` | 只读目录、素材与模型状态，不获取模板或下载模型 |
| `template.status` | `templateId?` | 只读整体或指定模板的就绪状态 |
| `template.sync` | `revision? / rescan? / confirm?` | 复用原共享同步流程；全新用户等待确认，明确下载时传 `confirm:true`；不下载模型 |
| `template.acquire` | `templateId / revision?` | 获取指定已发布模板的素材，不实例化、不生成 |
| `template.import` | `path` | 通过桌面桥导入本地 ZIP 或已解压目录，识别多层包裹的模板清单与素材，复用完整校验和共享锁 |
| `template.apply` | `templateId / revision? / position?` | 在当前画布执行原模板实例化并保存，返回真实节点，不自动生成 |

先查询，例如：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-查询-唯一值","actionId":"template.list","params":{"query":"姿势迁移"}}}
```

返回的 `items` 含 `state`、`missingAssets`、`modelReady/modelPending`、`acquiredRevision`、`requiredLoras` 和目标节点参数；状态含义如下。`catalogSource:"local-fallback"` 时同时查看 `catalogError`，不要声称已读取最新云目录。

| `state` | 处理 |
| --- | --- |
| `ready` | 素材、获取版本和模型检查通过，可实例化 |
| `loading` | 原素材同步或模型状态检查尚未结束，继续查询 |
| `missing-assets` | 缺参考/预览素材；结合 `needsAcquire` 获取已发布独立模板，或同步/导入对应基础包 |
| `missing-models` | 模型或LoRA未就绪，说明具体缺项，不擅自下载模型 |
| `needs-acquire` | 已发布模板尚未获取当前修订，获取后重新检查 |
| `preview-only` | 当前版本仅可预览，不可获取或加入画布 |

默认只读取。用户明确要求使用指定模板时，可在已授权范围内完成直接必要的素材准备；仅要求检查时不自动安装。这不自动授权下载模型、覆盖用户原素材、跨项目写入或发布共享包。预览图可见不证明参考完整，模板已获取也不证明素材仍在。

`sync.firstDownloadNeedsConfirmation:true` 是等待首次素材下载确认；`started:false` 不代表失败，也不等于已就绪。用户明确要求下载素材后，支持该参数的宿主可调用 `template.sync {confirm:true}`；明确获取某模板可用 `template.acquire`。不要靠反复刷新、版本提示或读取目录绕过确认。旧用户可在后台更新，下载期间查询 `stage/percent/completedBytes/totalBytes`；继续复用已有本地素材。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-同步-唯一值","actionId":"template.sync","params":{"rescan":true}}}
```

同步回执 `started:true` 不等于完成；用 `template.status` 继续读取 `sync.status/stage/percent/error` 及具体模板状态。共享同步可能处于 `checking/downloading/installing/ready/error`，不要绕其锁、缓存或校验直接改记录。查询指定模板状态：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-状态-唯一值","actionId":"template.status","params":{"templateId":"h3-pose-transfer"}}}
```

获取已发布独立模板：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-获取-唯一值","actionId":"template.acquire","params":{"templateId":"从目录选择的已发布模板ID"}}}
```

只有已发布且可获取的模板支持 `acquire`。`acquire/apply` 的可选 `revision` 应取刚查询到的模板修订，变化时报错后重新读取；本地内置模板没有正整数修订时省略，不混用素材包修订或画布保存修订。`sync` 不确定所需素材包修订时也省略该参数。

本地包导入仅支持带原桌面导入桥的窗口；把 `path` 替换为用户指定 ZIP 或已解压目录的完整本地路径。多层包裹目录会有界识别包含 `manifest.json` 与 `media` 的模板包；发现多个包时选择具体包，损坏、链接、越界或超限内容按真实错误处理。缺桥时不换后台解压或直接写素材记录。导入成功仍须检查模板与模型状态。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-本地包-唯一值","actionId":"template.import","params":{"path":"用户指定ZIP或已解压目录的完整本地路径"}}}
```

在已授权的新画布中加入准备好的模板：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-加入画布-唯一值","actionId":"template.apply","params":{"templateId":"h3-pose-transfer","position":{"x":0,"y":0}}}}
```

读取回执 `nodeIds`、`targetNodeId`、`referenceNodeIds/referenceOrder` 并核对图1/图2顺序。`generated:false` 表示尚未生成；然后对真实目标节点 `update_node`，只改用户指定的提示词、模型、比例、清晰度或 `inputJson` 中的LoRA。保留显式选择和不相关连线，替换素材后核对身份与场景。运行时用返回的参考顺序，不猜节点ID。旧宿主缺少动作时不能将源码测试说成目标软件已运行。

### 替换模板参考图（保留图序）

`update_node` 不允许写媒体。现有原生工具没有通用“同节点替换参考文件”动作；不能向 `data.image` 填URL。使用以下流程，保留用户原图节点和其它连线：

1. 读取 `template.apply` 的 `referenceOrder`（或 `referenceNodeIds`）、目标节点完整提示词和真实 `edges`。记录每张图的语义位置、当前素材URL、该目标的入边ID及 `sourceHandle/targetHandle`；不要把文字、风格、视频等不同用途连线混作普通图边。
2. 用 `bbtv_live_import` 导入用户明确指定的新文件，取得新节点ID；已在软件媒体库的素材可用 `import_asset`。导入完成仍保留原图，不把结果图自身或更早结果增加为参考。
3. 构造完整的新引用顺序，只替换指定位置。例如H3图1换姿势时是 `[新姿势, 原主体]`，图2换主体时是 `[原姿势, 新主体]`。
4. 对该目标的这一组普通图像参考边全部 `disconnect`，再按新顺序逐条 `connect`，保留每个位置原有的handle。只断开待重排的图边，不删除源节点、不改其它用途连线。**只断旧边并把新图追加末尾，会令图1变图2。**
5. 从读回的完整提示词中，仅将被替换节点的完整 `@{{旧节点ID}}` token 换成 `@{{新节点ID}}`；其余正文和其它绑定不变。没有该token且使用图1/图2序号的提示词，保留正文并核对新图序。不要重写模型、LoRA、比例或清晰度。
6. `read` 目标与全部新引用，再核对真实有序入边、每个引用节点的当前素材URL及提示词绑定；必要时用 `bbtv_live_image` 目检新图。现有 `read` 返回节点和边，不直接返回内部 `imageInputs`；不要编造这个字段。确认它们与拟提交的 `referenceNodeIds` 顺序一致后才生成。源码验收另使用真实解析器验证了图1/图2两种替换。

本地文件导入示例，路径必须替换为用户指定的完整本机路径：

```json
{"name":"bbtv_live_import","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-新姿势素材-唯一值","path":"用户指定新图片的完整本机路径","nodeType":"image","title":"新姿势参考","alias":"new_pose"}}
```

以下仅演示未编辑的H3默认提示词替换图1；示例中的ID、边ID和handle应使用刚读取的真实值。已有自定义提示词时先只替换其完整token，再把整个原串填回 `data.prompt`，不能用示例覆盖正文。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"模板-替换图1-唯一值","autoFit":false,"actions":[{"type":"disconnect","edgeId":"pose-edge-id"},{"type":"disconnect","edgeId":"subject-edge-id"},{"type":"connect","source":"new-pose-node","target":"target-node","sourceHandle":"right","targetHandle":"left"},{"type":"connect","source":"subject-node","target":"target-node","sourceHandle":"right","targetHandle":"left"},{"type":"update_node","nodeId":"target-node","data":{"prompt":"让@{{subject-node}}中的主体采用@{{new-pose-node}}中的姿势，保留@{{subject-node}}主体的身份特征、外观与背景。仅改变姿势，保持自然的肢体比例与光影。"}},{"type":"read","nodeIds":["new-pose-node","subject-node","target-node"]}]}}
```

替换图2时，按 `[原姿势, 新主体]` 重连，仅替换旧主体token。读回确认后再用 `generate` 的 `referenceNodeIds` 明确提交这两个真实ID；不要将旧目标成图算作第三个输入。不支持的旧宿主应报告版本或操作缺口，不绕后台媒体记录。

## 节点与参数

先在 `bbtv_live_batch` 的 `actions` 中发送 `{"type":"models"}`，一次取回本地模型和已启用的云连接。选取用户点名模型的实际 ID 并核对它支持的输入类型。相同名称出现在多个连接时采用用户指定的 `connectionId`。

| 用户输入 | 结果节点和模式 | 提交前核对 |
| --- | --- | --- |
| 文本生成图片 | `image`，`generationMode:"text-to-image"` | 使用该模型提供的清晰度档位，保留明确指定的画幅 |
| 一张或多张图加修改要求 | `image`，`generationMode:"image-to-image"` | 模型支持编辑，每条来源图连到独立结果节点，`referenceNodeIds` 与提示词中的图序一致 |
| 文本生成视频 | `video`，`referenceMode:"text-to-video"` | `duration` 用秒数字符串，选该模型支持的时长及分辨率 |
| 首帧或首尾两帧驱动视频 | `video`，`referenceMode:"first_frame"` 或 `"first_last_frames"` | 把首帧、尾帧依次接入，检查目标模型支持首尾帧 |
| 多张外观参考或已有视频 | `video`，按模型支持选 `reference-to-video`、`video-to-video` 或 `omni_reference` | 逐项读取图片、视频和音频节点的媒体类型。深度视频用于动作参考时只连接该深度片段和用户指定的其他素材 |

定好模式后以 `add_node`、`connect`、`read` 完成一次建图。读回目标节点的模型、模式、引用顺序和参数，使用下面的队列流程提交。同一模型的不同连接可能接受不同数量的参考输入，按这次选定连接的能力填写。

新任务未指定已有项目时先创建独立画布：

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-新画布-唯一值","actions":[{"type":"create_canvas","title":"春日商品海报 · Codex"}]}}
```

节点标题、模型、提示词、比例和清晰度放在 `data`；不要把 `title` 放在 `add_node` 顶层。`inputJson` 在新版可接受 JSON 对象或对象字符串，保存时统一为字符串；兼容旧版使用 `JSON.stringify(options)`。参数 JSON 上限64000字符，默认读取的提示词摘要仅240字符，两者都不是提示词500字限制。畸形 JSON、错误类型和真正超长应分别定位，不压缩正常提示词来掩盖字段类型错误。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-节点-唯一值","actions":[{"type":"add_node","nodeType":"image","alias":"result","data":{"title":"商品主图","provider":"comfyui","model":"实际可用图片模型ID","prompt":"用户要求的完整画面描述","inputMode":"generate","generationMode":"image-to-image","sceneMode":"image-to-image","aspectRatio":"3:4","resolution":"16MP","inputJson":"{\"batch_size\":1,\"loras\":[]}"}},{"type":"connect","source":"实际参考节点ID","target":"$result"},{"type":"save"}]}}
```

例子只建图；`16MP` 适用于支持该档位的 H3 Image，不要给其他模型套用。H3 Image 常用 `4MP/9MP/16MP`；其他图片模型通常使用 `1K/2K/4K`，真实档位以当前模型能力为准。比例是宽:高，`3:4` 和 `9:16` 为竖图。云端还需保留已启用连接的 `connectionId`，模型名称来自该连接实际目录。

更新现有待执行节点：

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-参数-唯一值","actions":[{"type":"update_node","nodeId":"实际结果节点ID","data":{"prompt":"本次用户修改的提示词","aspectRatio":"9:16","resolution":"9MP","inputJson":"{\"steps\":6,\"cfg\":1,\"sampler\":\"lcm\",\"scheduler\":\"simple\",\"loras\":[{\"name\":\"实际已安装LoRA相对名称\",\"enabled\":true,\"strength\":1}]}"}},{"type":"read","nodeIds":["实际结果节点ID"]}]}}
```

`update_node` 只编辑输入，不注入媒体、伪造运行状态或生成历史。LoRA 选实际已安装名称及匹配模型；是否支持独立文本编码器强度以目录为准。切比例、模型或清晰度后检查旧的 `size/width/height/custom_size/aspect_ratio` 是否与新设置冲突。自动复制比例可以按模型支持档位匹配；普通手动选择不应被静默替换。

同节点重新生成仅用于该节点真实生成的媒体；没有另改参数时复用原输入，用户已编辑则使用本次输入。导入、粘贴、复制的成品是参考资产，应保留原图创建相连结果。`variant` 对应 `+1`，使用同一组输入参考创建平行结果，不把当前或较早结果累加为新参考：

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-加一-唯一值","actions":[{"type":"generate","nodeId":"实际生成结果节点ID","intent":"variant"},{"type":"queue","operation":"start"}]}}
```

只有文本时使用明确文生图模式；有效图片连接默认图生图，并尊重用户手动模式。`referenceNodeIds` 可明确本次参考节点顺序，执行前读回确认，不能用标题猜图1/图2身份。

需要在输入框显示可点击的参考标记时，提示词写 `@{{实际参考节点ID}}`，并保留对应连线。例如“让 @{{主体节点ID}} 采用 @{{姿势节点ID}} 的动作，保留主体和背景”。图1、图2由实际输入顺序确定，名称与引用要一致。运行中的节点不能直接改输入；等待完成后修改，或在用户明确要求取消时取消原任务，再读回状态；不要把新提示词冒称成上一轮实际使用的提示词。

`$alias` 仅在当前执行器仍持有该画布别名时有效；重连后读回真实 ID，不猜别名仍存在。省略 `position` 时执行器按显示边界紧凑排布；显式位置会保留。便签正文用 `noteHtml`，样式用 `noteStyle`，不要把实现指令写进画布说明。

## 语音转文字

在实际 `template.list` 中找到 `speech-to-text` 且状态就绪时，使用 `template.apply` 创建音频输入和文本结果；模板不存在就说明目标版本尚不支持。将用户音频用 `bbtv_live_import` 导入，连接到模板的文字结果；只替换本次模板里尚无素材的空音频输入，保留一个有效音频来源。

识别使用 `sensevoice-small`，语言支持 `auto/zh/en/yue/ja/ko`。模板已设置识别参数时保留它们；用户要求切换语言再修改对应选项。按目标版本的音频时长与文件限制处理，不自动截断。排队、启动后读取真实文本结果及运行状态；Qwen3-TTS 是文字转语音，不能作为第二个识别模型。

## 图片与视频原生工具

先 `bbtv_live_actions {clientId,nodeIds:[...]}`，查看对应节点动作的 `available/reason`、参数与 `upscaleModels`，再调用返回的 `actionId`。模型未就绪、无媒体、锁定或正在运行时，遵守实际不可用原因。

传统高清和H3细节增强是不同入口。前者使用实际放大模型；后者使用H3细节增强请求。不得普通生图、传统缩放或其他模型冒充：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"图片-高清-唯一值","actionId":"image.upscale","nodeId":"实际原图节点ID","params":{"mode":"queue","model":"upscaleModels中的实际模型ID","options":{"scale":2,"pre_scale":1,"upscaleProfile":"high-fidelity"}}}}
```

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"图片-细节-唯一值","actionId":"image.detail-enhance","nodeId":"实际原图节点ID","params":{"mode":"queue","presetId":"natural","resolution":"9MP"}}}
```

这些 `queue` 操作只入原可见队列，随后启动队列并检查真实产物。不传队列参数时，`image.upscale` 或 `image.detail-enhance` 打开原面板，继续使用UI快照设置。

常用已实现入口：

| 任务 | 动作及参数要点 |
| --- | --- |
| 图层/灯光/修脸/机位 | `image.layers`、`image.lighting`、`image.face-restore`、`image.camera`，打开后读真实控件 |
| 裁剪/宫格切分/旋转/标注 | `image.transform`，`mode` 为 `crop/grid/rotate/annotate` |
| 角度分离 | `image.angle-separate`，按目录使用 `mode/quality/selectAll` |
| 资产图/宫格 | `image.asset`，`presetId` 从目录枚举选择 |
| 图片复刻/去水印/二采 | `image.recreate`、`image.watermark`、`image.refine` |
| 视频复刻/重拍/接续 | `video.recreate`、`video.remake`、`video.append`，分别使用对应原入口 |
| 人物/人脸替换 | `video.replacement`，`kind` 为 `character` 或 `face`，在原面板保留视频、身份与区域引用 |
| 白模/结构/深度 | `video.white-model`、`video.structure`、`video.depth`，遵守实际模型可用性 |
| 视频放大/补帧/修脸 | `video.upscale`、`video.interpolate`、`video.face-restore`，打开原设置面板 |
| 字幕/剪辑/音轨工具 | `video.subtitles`、`video.trim`、`video.mix_audio`、`video.separate_audio`、`video.extract_audio` 等，打开原面板后按快照操作 |
| 生成历史/素材/设置 | `canvas.history`、`canvas.assets`、`settings.open` |

视频复刻时在 `video.recreate` 的面板里给参考图分配人物、场景、物品或风格，并按需要选择是否保留原声。逐镜读回视频后，再确认合成结果的时长和音轨。重拍用 `video.remake`，从片尾继续用 `video.append`，两者都从实际源视频调用。主体替换的面板可以选择目标范围、外观参考、保留原声与口型，对照源视频核对被替换的角色和旁人。

从源视频一次调用对应动作，再用 `bbtv_live_read` 沿出边查看本次新增的结果节点。内测 17 的「提取音频」和「音视频分离」会直接开始处理，保留原视频及其原声。

| 要保留的结果 | 动作 | 完成时的结果 |
| --- | --- | --- |
| 原视频的整条音轨 | `video.extract_audio` | 一个有媒体地址的音频节点 |
| 单独音轨和静音画面 | `video.separate_audio` | 一个音频节点和一个无音轨的视频节点 |
| 独立的人声与伴奏 | `video.vocal_separation` | 两个音频节点，按「人声」「伴奏」辨认 |

截取播放头所在画面用 `video.capture-frame`。连续长视频用 `video.continuum` 打开原面板。按像素缩放时，若当前动作目录缺少独立缩放入口，选中视频后用 `bbtv_live_ui` 在「更多 → 缩放」设置尺寸；「放大」对应增强工具。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"视频-人物替换-唯一值","actionId":"video.replacement","nodeId":"实际视频节点ID","params":{"kind":"character"}}}
```

事件动作的回执通常只确认原面板入口已调用，不代表替换、修脸、复刻或导出已完成。重读 `bbtv_live_ui {operation:"snapshot"}`，以当次控件 ID 操作。界面变化后旧 ID 失效；自定义下拉先展开或使用真实可见选项的 `select`，不执行任意JS。

Krea2风格与双采用实际目录中的模型。`loras` 控制首轮，`image_second_pass_loras` 只给目标Krea2阶段；显式 `[]` 关闭对应风格。当前节点真实生成且支持二采的Krea2/MOSS成图使用 `image.refine`，保留原图建立连接结果；不能接H3或冒称恢复历史潜空间。H3视频二采另用 `video.refine`，遵守其真实可用状态。

## 队列取消与定位

`generate` 只入队，`queue/start` 才派发。下面明确使用新任务意图：

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-生成-唯一值","actions":[{"type":"generate","nodeId":"实际待执行节点ID","intent":"new","referenceNodeIds":["图1实际节点ID","图2实际节点ID"]},{"type":"queue","operation":"start"}]}}
```

0.2支持通过原任务队列读取当前画布的最近任务，也可按节点过滤：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-状态-唯一值","actionId":"queue.status","params":{"nodeId":"实际生成节点ID"}}}
```

返回 `items` 包含真实状态、`runId`、源/结果节点、时间与错误，最多100条；`count/truncated` 区分总数和截取结果，不把当前画布查询当成跨项目全局队列。继续使用 `bbtv_live_read` 核对节点实际媒体，普通摘要不够时传 `nodeIds`；旧宿主无 `queue.status` 时也用节点读取和真实队列UI确认。

`bbtv_live_image` 返回选中图的预览与原始尺寸；预览缩略图不能替代原图作为后续生成素材。需要检查历史结果时，用 `node.media-select {index}` 再读取媒体。

等待项取消使用 `queue {operation:"cancel",nodeId}`；已运行的节点使用 `cancel_run`，之后确认实际停止。`queue/pause` 只停后续派发；MCP顶部“停止控制”只撤销智能体控制，不能据此说已取消生成。超时先读状态，避免重复提交可能计费的任务。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-取消-唯一值","actions":[{"type":"queue","operation":"cancel","nodeId":"实际等待节点ID"},{"type":"cancel_run","nodeId":"实际运行节点ID"}]}}
```

定位单个节点可用0.2的 `node.focus`，`nodeId` 位于工具外层参数，`params` 为空；运行或锁定节点也可定位：

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-定位-唯一值","actionId":"node.focus","nodeId":"实际结果节点ID","params":{}}}
```

也可用 `select_nodes`、`fit_view` 或 `move_node`，只处理本次已授权节点。交接前保存并聚焦结果；不要每次轮询都fit整张库：

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"实际可见窗口ID","requestId":"创作任务-交接-唯一值","actions":[{"type":"select_nodes","nodeIds":["本次结果节点ID"]},{"type":"fit_view","nodeIds":["本次结果节点ID"]},{"type":"save"}]}}
```

首错停止批次并读取部分成功回执。仅在明确原因与修正后进行有针对性的重试；已被上游接收或状态未知时不重投。报告区分已入队、运行中、失败、真实产出和用户需接手的部分。

## 素材与接口配置

`bbtv_live_import` 接受用户指定的本地普通媒体绝对路径、`nodeType` 和独立 `requestId`；文件夹先列清单逐项导入。遵守实际文件类型、大小、路径与链接限制，不把目录当文件，不用缩略图或假链接充原图。批次 `import_asset` 用已存在且允许导入的素材URL。

仅在用户明确要求接入API时使用支持版本的 `bbtv_configure_api`，把用户提供的密钥只交给可见窗口与其指定供应商。自定义连接需实际名称和基础地址；已有连接用 `connectionId` 精确更新；Azure使用真实部署名称。普通UI密钥框受保护，不能尝试读取或绕过。

回执 `saved` 表示配置已保存，模型目录读取、手动部署或跳过验证由 `verification.status` 区分；`generationVerified:false` 表示尚未证明实际生成权限。模型列表成功不证明该分组可调用图片、视频或文本，也不证明上传已成功。

人物连续素材检查同一五官、年龄、发型、服装及未要求修改的内容。视频需核对原片、身份、动作、对白与音轨引用；重编码不是新生成，未观察或审听的嘴型和音轨一致性不能标通过。用户要求录屏时可使用软件的演示速度，保留真实控制者名称，不通过额外快捷键隐藏控制。

任何外部发布、分享上传、群消息或删除其他项目仍需对应用户授权；连接、安装技能和普通创作均不自动授予这些权限。
## 建模与渲染

BBTV 0.2.8 本地验证工作树增加了桌面建模动作，BBTV DCC 桥接版本 0.1.1。用 dcc.status 回读 bridgeVersion，并核对在线实例的同名字段。旧版插件可能不提供版本号。先从 `bbtv_live_actions` 检查 `dcc.status`、`dcc.connect`、`dcc.invoke` 是否可用。需要建模权益、与当前设备兼容的插件，以及用户授予的本机操作权限。外部 MCP 不继承其他会话的完全权限。先用用户指定的画布窗口开始控制。建模每一步单独使用 `bbtv_live_invoke`，每次换一个新的 `requestId`。

1. 用户只让检查时只调用 `dcc.status`。按图建模先用 `bbtv_live_image` 看清参考图，核对部件连接、比例和透视。把单张图无法确定的背面和尺寸标为估算，不承诺像素级一致。
2. 指定宿主时只连接该宿主。优先复用用户正在工作的场景，只有一个匹配实例时传它的 `instanceId`。出现多个实例时按场景名和 PID 请用户指定。未指定软件时 `host` 用 `auto`。没有在线场景时交给 BBTV 识别已装插件、已运行进程及常用桌面快捷方式。保留正常用户配置，不创建隔离版或强选最高版本。若提示插件升级需重启，请用户先保存，不能擅自关闭。
3. 核对 `dcc.connect` 返回的 `instance.capabilities`。需要看场景才用 `scene.info`、`scene.objects`、`selection.get`，参数 `{}`。可用 `selection.set` 的 `ids` 选定已读回对象，或 `view.frame` 的 `selected:true` 定位选区。
4. 优先用 `scene.compose` 创建相机、灯光、各部件和材质。根据图片选择水平视角、机位、明暗和构图。用户要求导回或完成模型时传 `exportModel:true`，只导出刚创建的部件。若只需建模不导回，省略此字段。只对既有场景做导出则用 `model.export`，必须指明 `args.selected`，仅用户明确要求导出整个原场景时可用 `false`。
5. 需要可编辑工程时，对已确认的选区单独调用 scene.save，传 args.selected 为 true。仅用户明确要求整个原场景时设为 false。3ds Max 返回 .max，Blender 返回 .blend。保存副本和导出互相独立。只需桌或椅时创建该对象的部件，或从 scene.objects 回执选择该对象的真实 ID 后另存，不能把整个场景当成单件。
6. 回执的 `modelNodeId` 用 `bbtv_live_read` 核实模型。分别用 `bbtv_live_image` 查看 `previews[].nodeId` 并与原图对照。检查 `warnings`、材质图、白模图、建模软件、实际输出和仍需调整的地方。预览失败或中途取消时检查现有场景和画布，避免重复建模。

```json
{"name":"bbtv_live_invoke","arguments":{"requestId":"status-1","actionId":"dcc.status","params":{}}}
```

```json
{"name":"bbtv_live_invoke","arguments":{"requestId":"connect-1","actionId":"dcc.connect","params":{"host":"auto"}}}
```

```json
{"name":"bbtv_live_invoke","arguments":{"requestId":"scene-1","actionId":"dcc.invoke","params":{"instanceId":"替换为返回的实例ID","tool":"scene.compose","exportModel":true,"args":{"name":"圆桌","parts":[{"kind":"cylinder","name":"桌面","position":[0,0,73],"size":[90,90,4],"color":"#C58E56","material":"wood","roughness":0.4},{"kind":"cylinder","name":"立柱","position":[0,0,37],"size":[10,10,68],"material":"metal","metallic":0.9},{"kind":"cylinder","name":"底座","position":[0,0,1.5],"size":[50,50,3],"material":"metal"}],"camera":{"position":[150,-220,155],"target":[0,0,42],"fov":38},"lights":[{"position":[-110,-140,210],"color":"#FFEBCC","intensity":1.25}],"preview":"both","width":960,"height":720}}}}
```

- `scene.build` 支持 `name` 和 `parts`，各部件包含唯一名称、`kind`、中心位置 `position` 和正尺寸 `size`。可选 `rotation` 为 XYZ 角度，`color` 为 #RRGGBB，`material` 为 wood、metal、fabric、plastic、glass 或 stone。基础形状为 box、sphere、cylinder，球和柱的 X 为直径，柱的 Z 为高。仅发布该基础能力的实例不传相机和贴图。
- 支持 `scene.compose` 的 3ds Max 与 Blender 还可用 cone、plane、torus、mesh。圆环的 Z 管径须小于 X 外径的一半。mesh 传 3 至 512 个局部 XYZ 顶点 `vertices` 和 1 至 1024 个零基三角面 `faces`，各顶点都需使用，三角面不可重复或退化。box 可带 bevel 倒角半径，上限为最短边一半。mesh 可用 smooth 布尔值控制平滑。Z 轴向上，预览宽高 256 至 1920，水平视角 10 至 120 度。可选最多 8 个点光源，强度 0.01 至 20。默认 `both` 同时渲染 `material` 和 `clay`。
- `metallic`、`roughness` 的范围为 0 至 1。`texture` 仅使用用户明确提供的、已保存场景同一目录的普通 PNG 或 JPEG 文件名，例如 `oak.png`。不能把参考照片或颜色冒充贴图，不传路径和 URL。每批最多 100 个部件、12 张贴图，完整场景参数不超过 60000 个 UTF-8 字节。别发脚本、凭据或会话编号。
