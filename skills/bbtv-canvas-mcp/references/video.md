# 视频生成与成片工具

先看用户手上有什么。**只有想法或参考素材**用第 1～5 节建视频草稿。**已有成片要加工**直接看第 6 节。**草稿要出片**走第 7 节。用户只要草稿时保存后结束，不启动队列。

## 1. 先选输入与模型

按[连接与版本识别](mcp-operations.md#连接与版本识别)选可见窗口、开始控制并确认目标画布。新创作用新画布，续作使用用户指定画布。下列每段是一次完整的工具调用，按任务选用。把 `WINDOW_ID`、大写占位 ID、示例模型与提示词换成实值，写调用和每一轮状态查询都换新 `requestId`。同一批次的 `$pair` 只指向该画布刚定义的别名，后续优先使用返回的真实 ID。

先读模型及当前图谱，等 `ready:true`，记录现有节点、入边、选中素材与原有任务。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-inspect-UNIQUE","autoFit":false,
"actions":[
  {"type":"models"},
  {"type":"read"}
]}}
```

| 目标 | 节点 `provider` 和 `model` | 开始前确认 |
|---|---|---|
| 本地标准、加速、多参考、角色与声音 | `comfyui`、`studio:minimax-h3` | `comfyui.connected`，模型的 `available / modes / reason`、`comfyui.videoLimits`、`production` |
| 用户要求 Tela | `comfyui`、`studio:minimax-h3-tela` | 同名视频模型的 `telaVideo` 与对应模式权重，见第 4 节 |
| 用户指定 API 或云端模型 | `openai`、所选连接下的实际视频模型 ID | `cloud.connections` 中已启用的 `connectionId` 及 `type:"video"` 型号，见第 5 节 |

用户已选择的线路、时长、声音和清晰度优先。缺资源先报告实际原因，按用户要求准备对应模型，刷新目录再核对。不要因本地缺模型自行把素材发给云端。

| 用户意图 | 节点 `data.referenceMode` | 连到新视频草稿的素材 |
|---|---|---|
| 只按文字拍一段 | `text-to-video` | 无媒体引用，完整描述放 `data.prompt` |
| 让这张图动起来 | `first_frame` | 1 张首帧。常规 H3 要反推到指定尾帧时，在参数中加 `frame_anchor:"last"` |
| 从 A 平滑过渡到 B | `first_last_frames` | 先 A 后 B，共 2 张不同图。两张人物参考不应自动当首尾帧 |
| 参考人物、产品、场景或音色 | `reference-to-video` | 常规 H3 最多 9 张图片、3 段独立声音，须有有效参考。明确写出每份素材的作用 |
| 用原片作动作或镜头参考 | `video-to-video` | 常规 H3 接 1～3 段视频，可另带身份图、声音。原声与新音轨另选 |
| 长镜头 | `long-text-to-video` 或 `long-image-to-video` | 常规 H3 无媒体或单张起始图。已有视频接着拍用第 6 节 `video.append` |

表中数量按常规本地 H3。Tela 和云端另有限制。模型目录能力名 `image-to-video`、`first-last-frames` 写到节点时分别用 `first_frame`、`first_last_frames`。多参考优先显式选模式，避免依赖 `auto`。

## 2. 建草稿并检查连线

**例 A，常规 H3 文生视频。** 用户没有指定参数时，可先做 5 秒、480p、标准采样的单条草稿。用户要求直接生成指定规格时按要求设置，无需另跑预览。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-text-UNIQUE",
"actions":[
  {"type":"add_node","nodeType":"video","alias":"fog",
   "data":{"title":"雾中灯塔","inputMode":"generate","provider":"comfyui","model":"studio:minimax-h3","aspectRatio":"16:9","aspectRatioSource":"manual","resolution":"480p","duration":"5","referenceMode":"text-to-video","prompt":"薄雾中的海上灯塔，镜头缓慢向前推进，灯光扫过雾面，只有海浪声。",
   "inputJson":"{\"speed_recipe\":\"native\",\"acceleration\":\"none\",\"steps\":20,\"cfg\":1,\"fps\":24,\"audio\":true,\"background_music\":false}"}},
  {"type":"read","nodeIds":["$fog"]}
]}}
```

**例 B，两张图片做首尾帧。** 已有素材直接用真实节点 ID。用户给的是本机文件时，每份素材单独用 `bbtv_live_import` 导入，分别选择 `image`、`video` 或 `audio`。先读回媒体地址，给第一张和第二张分别记下 ID。不要把文件路径填进 `prompt` 或伪造 `data.video`。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-pair-UNIQUE",
"actions":[
  {"type":"add_node","nodeType":"video","alias":"pair",
   "data":{"title":"清晨开窗","inputMode":"generate","provider":"comfyui","model":"studio:minimax-h3","aspectRatio":"16:9","aspectRatioSource":"manual","resolution":"480p","duration":"5","referenceMode":"first_last_frames","prompt":"从关闭的木窗开始，窗扇缓慢向外打开，结束时与尾帧对齐，固定机位。",
   "inputJson":"{\"speed_recipe\":\"native\",\"acceleration\":\"none\",\"steps\":20,\"cfg\":1,\"fps\":24,\"audio\":false,\"background_music\":false}"}},
  {"type":"connect","source":"START_IMAGE_ID","target":"$pair"},
  {"type":"connect","source":"END_IMAGE_ID","target":"$pair"},
  {"type":"update_node","nodeId":"$pair",
   "data":{"referenceMode":"first_last_frames"}},
  {"type":"read","nodeIds":["$pair","START_IMAGE_ID","END_IMAGE_ID"]}
]}}
```

检查最后一次 `read`。目标入边按首帧、尾帧排列，两个来源的 `data.image.url` 正确，目标 `referenceMode` 仍为 `first_last_frames`。连线可能联动模式、画幅或采样参数，错了先修再读。只改本次新连的错误边，用 `disconnect` 传实际 `edgeId` 再按顺序连接。单改 `referenceNodeIds` 不能代替真实有序入边。

**参数放置。** `title / prompt / provider / model / connectionId / aspectRatio / resolution / duration / referenceMode` 放在 `data`，`duration` 用秒数字符串。采样、声音与模型专属字段写到 `data.inputJson`，示例使用 JSON 对象字符串。编辑旧节点时先读取并解析原值，只改相关键，重新序列化整个对象。别名不会在提示词或参数字符串中展开。引用素材用真实 `@{{节点ID}}`，保留正文，检查每个 ID 有对应连线。

## 3. 常规 H3 的画面、采样和声音

| 控件 | 选择与检查 |
|---|---|
| 比例、尺寸 | 横屏 `16:9`，竖屏 `9:16`，手选比例可用 `aspectRatioSource:"manual"`。常用 `384p / 480p / 720p / 1080p`。优先让应用计算，切档时清除不再适用的 `width / height`。两边按 32 对齐，64～2048。16:9 的 720p 常落到 1280×736 |
| 秒数、帧数 | 固定 24 帧/秒。普通单镜头 0.2 秒起，上限看 `normalMaxSeconds`，通常 15 秒。按秒时去掉残留 `frames`，`seconds` 与 `duration` 一致。按帧时 `frames` 优先，并按 17k+5 对齐。5 秒输出 120 帧，内部可采样 124 帧 |
| 超长或分段 | 单镜头超过 15 秒先看 `extendedAvailable` 与当前尺寸建议上限，原视频参考预处理最长 15 秒。长视频模式总时长 8～128 秒，受界面实际限制。在“总时长”修改，读回 `long_video.totalSeconds`、`seconds`、`duration` 一致，清除旧 `frames` 和 `extended_duration` |
| 音轨 | `audio:true` 开生成音频，`background_music:true` 允许背景音乐。对白或现场声可关配乐。视频参考要原声先确认原视频有声音并选 `preserve_source_audio:true`。要模型新音轨则设为 `false` 并开启音频。静音同时关原声和新音频。旧参数有 `generate_audio:false` 时会阻止生成音频 |
| 字幕、种子、低显存 | `generate_subtitles:true` 开启字幕后处理，检查实际字幕。复现时记录界面种子与锁定方式，比较时保持其余设置一致。`low_vram:true` 用于常规低显存路径，实际速度和可用尺寸以设备反馈为准 |
| LoRA 与二采 | LoRA 名称、强度范围按已安装目录。普通 H3 可查 `comfyui.h3Refine` 再选连续二采。参数 `second_pass:true`、`second_pass_steps` 2～12、`second_pass_denoise` 0.05～0.45、`second_pass_scale` 1～2，默认 6、0.25、1。已生成的视频后置二采用第 6 节入口 |

### 采样选择

查 `comfyui.production.recipes`，参考类任务查 `referenceRecipes`，按对应的 `available / reason` 选择。切换时优先用界面联动设置，读回 `speed_recipe`、`steps`、`sampler`、`scheduler`，勿混用旧加速参数。常规单镜头 CFG 固定 1。

| 选择 | `speed_recipe` | 配套与限制 |
|---|---|---|
| 标准 | `native` | `acceleration:"none"`，20～50 步，常规默认 20。动作控制通常 40 步 |
| 快速预览或 8 步加速 | `turbo4`、`turbo8` | 对应 4、8 步和专用 LoRA。首尾帧与多参考的文件不同，保持对应输入模式。加速自定义范围 1～12 步 |
| Pika | `pika6` | 固定 6 步，LCM 和配套调度。按 FL2VA 或 Ref2VA 查相应资源 |
| FastH3 | `fast8` | 专用模型，常用 8 步。以当前模式可用配方为准 |
| Pi-H3 | `pi2` | 固定 2 步，需专用适配器。仅文本、首帧、尾帧、首尾帧单次采样。关闭二采，勿连视频和音色 |
| 15 步分段采样 | `native` 加 `h3_community:true` | 先查 `comfyui.h3Community.ready`。固定 15 步、Euler、simple、关闭加速和连续二采，仅文本或图片输入。勿混入剧本、专用替换任务、动作控制或长视频设置 |

### 角色、动作与声音

- **跟随运镜**时，用视频参考模式连原片，说明要保留的镜头速度、轨迹和动作。需要明确控制骨架、轮廓、深度、灰度或遮罩时，到“制作设置 → 动作”选择对应控件，选动作来源和已有控制片段。检查 `production.motionControl.available`、FL2VA、FunControl Union 2.0 和控制节点。用原生质量，控制片段至少覆盖输出时长。不要同时使用独立音色、人物替换、连续二采。
- **替换人物**优先从成片调 `video.replacement`，再选人物或人脸。制作设置里的 H3 人物替换任务需要原片、身份图及配套权重，检查 `production.characterSwap`，仅原生或已就绪的专用 8 步，不加其他 LoRA。
- **只要对白**时关背景音乐、开生成音频。使用 `canvas.voices` 打开声音库，有源视频也可用 `video.voices`。每个角色选对应声音，读回确有音频的节点 ID，连到视频。独立声音最多 3 段，请用多参考。切到首尾帧会失去声音引用。
- **指定说话人和时间**时，在“制作设置 → 角色与台词”新增角色，分配身份图和固定音色，按先后填角色、原文、起止秒数。原声参考选“模型原声”即 `native`，保留带声原片选 `source`，指定重读选 `tts`，核对不符才重读选 `tts-if-mismatch`。重新配音还要确认音色可合成、对应语音和识别组件实际就绪。

**双人示例。** 先连两张身份图和两条已授权的独立音色。用真实 ID 同步替换连线与剧本里的引用。图和声音各自从 1 开始编号。为方便核对，以下采用对象形式的 `inputJson`，仅在工具声明允许对象时使用，旧版先将这一项整体 JSON 序列化为字符串。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-voices-UNIQUE",
"actions":[
  {"type":"add_node","nodeType":"video","alias":"cast",
   "data":{"title":"双人对白","inputMode":"generate","provider":"comfyui","model":"studio:minimax-h3","aspectRatio":"16:9","aspectRatioSource":"manual","resolution":"480p","duration":"5","referenceMode":"reference-to-video","prompt":"两名成年搭档站在车站，小林在左、小白在右。按剧本轮流说话，另一人静静听。",
   "inputJson":{"speed_recipe":"native","acceleration":"none","steps":20,"cfg":1,"fps":24,"audio":true,"background_music":false,"video_task":"generate",
    "production_ir":{"version":1,"duration":5,"task":"generate","audioPolicy":"native",
      "characters":[
        {"id":"A","name":"小林","pictureSlots":[1],"pictureNodeIds":["IMAGE_A_ID"],"audioSlot":1,"audioNodeId":"VOICE_A_ID"},
        {"id":"B","name":"小白","pictureSlots":[2],"pictureNodeIds":["IMAGE_B_ID"],"audioSlot":2,"audioNodeId":"VOICE_B_ID"}],
      "dialogue":[
        {"characterId":"A","text":"准备好了吗？","start":0.3,"end":2.2},
        {"characterId":"B","text":"现在出发。","start":2.4,"end":4.6}]}}}},
  {"type":"connect","source":"IMAGE_A_ID","target":"$cast"},
  {"type":"connect","source":"IMAGE_B_ID","target":"$cast"},
  {"type":"connect","source":"VOICE_A_ID","target":"$cast"},
  {"type":"connect","source":"VOICE_B_ID","target":"$cast"},
  {"type":"update_node","nodeId":"$cast",
   "data":{"referenceMode":"reference-to-video"}},
  {"type":"read","nodeIds":["$cast","IMAGE_A_ID","IMAGE_B_ID","VOICE_A_ID","VOICE_B_ID"]}
]}}
```

检查 `production_ir.version` 为 1、`task` 和 `video_task` 一致，`duration` 与实际时长一致。最多 9 个角色、100 条台词，角色 ID 唯一，声音槽位不能共用。台词原文不写角色标签，时间不能重叠、越界或短到读不完。绑定断开时先按实际节点重选。生成后逐句核对说话人、漏句、原文、口型和时间。只读到成片地址时明确声音仍待试听。

## 4. MiniMax H3 · Tela

1. 查本地视频目录的 `studio:minimax-h3-tela`。Tela 使用自己的运行包和模型目录。Windows x64 需要匹配的 NVIDIA 显卡、FFmpeg 和 FFprobe。当前配置的 INT8、INT4 支持 `sm_86 / sm_89 / sm_120`，NVFP4 为 `sm_120`。以目标版本检测为准，不能把 ROCm 或 CPU 当作可用的 Tela 后端。
2. 未就绪时先查 `bbtv_live_actions` 的画布动作。支持 `model.list` 时按下方示例查可选资源。缺少该动作时，在本地模型选“MiniMax H3 · Tela”，查看“准备 MiniMax H3 · Tela”。核对量化版本、生成用途、Tela 解压目录和模型目录。用户已要求安装时再执行“安装 Tela”。已有配置先复用。原生目录选择器若未暴露给 MCP，说明需要用户选哪个目录，等待操作后重新读取。
3. 查模型的 `modes` 和 `telaVideo.installedRecipes`。只有 FL2VA 时，用文生、首帧或首尾帧，分别接 0、1、2 张图，不能带外接音视频。只有 Ref2VA 时，用多图参考或视频参考。多图连 1～5 张图，不连视频。视频参考恰好连 1 段原片，另可带最多 5 张图。两种参考均最多 3 段独立声音，只有声音不足以生成。按媒体地址去重计数。
4. 标准方案的 `tela_recipe` 为 `standard`。默认 Euler 25 步，按钮有 4、6、8、12、25，可接受 1～25 整数。CFG 范围 1～4，时间偏移用 `"6/3"` 或 `"12/3"`。要 Pika 先查当前家族的 `telaVideo.pika6.fl2va` 或 `.ref2va`，缺少时按“准备 Pika 配套”。`tela_recipe:"pika6"` 固定 6 步、LCM、CFG 1、`shift:"12/3"`。把标准改成 6 步仍是标准。
5. 使用 `telaVideo.ratios / resolutions` 的有效组合，宽高 64～2048 且为 32 的倍数。按秒设置 `tela_timing_mode:"seconds"`，时长 0.2～15 秒。按输出帧设置 `tela_timing_mode:"frames"` 和 `frames`，有效整数 5～360，固定 24 帧/秒。`audio:false` 关闭生成音频。不要带普通 H3 的采样配方、动作控制、二采或声音剧本参数。

**查找和预览资源。** 下面两步不会开始下载。读取 `items`，按量化版本和用途选 `tela:true` 的资源包。如果 `hasMore:true`，递增 `page` 继续查。把返回的 `bundleId` 填入第二个示例，勿将资源包 ID 作为视频模型 ID。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"WINDOW_ID","requestId":"video-tela-list-UNIQUE","actionId":"model.list","params":{"query":"Tela","page":1}}}
```


```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"WINDOW_ID","requestId":"video-tela-preview-UNIQUE","actionId":"model.download","params":{"bundleId":"TELA_BUNDLE_ID","sourcePreference":"auto","confirm":false}}}
```

先看 `pendingBytes / sources / requiresReview / reason`。用户明确要求下载该项时才可传 `confirm:true`。用户同时要求安装并启用所选 Tela 配方时，按[模型下载手册](models.md)在预览与提交时加 `prepareTela:true`。下载 Pika 配套时不加此项。需要授权审阅时保留原设置并说明入口。开始后按真实 `bundleId` 和 `job.jobId` 调用 `model.status`，没有任务编号就省略 `jobId`。同一任务仍在运行时不要新开下载。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"WINDOW_ID","requestId":"video-tela-status-UNIQUE","actionId":"model.status","params":{"bundleId":"TELA_BUNDLE_ID","jobId":"JOB_ID"}}}
```

只有文件大小匹配时仍要核对 `telaReady`，刷新 `models` 确认对应家族可用，之后才能建生成任务。

**Tela 示例。** 使用 FL2VA 首帧，输出 120 帧即 5 秒。若改为参考图而非固定第一帧，先确认 Ref2VA，改模式并重新读取参数。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-tela-UNIQUE",
"actions":[
  {"type":"add_node","nodeType":"video","alias":"tela",
   "data":{"title":"Tela · 港口日出","inputMode":"generate","provider":"comfyui","model":"studio:minimax-h3-tela","aspectRatio":"16:9","aspectRatioSource":"manual","resolution":"480p","duration":"5","referenceMode":"first_frame","prompt":"从输入首帧缓慢向前滑行，日光逐渐照亮港口，保留水面倒影。",
   "inputJson":"{\"tela_recipe\":\"standard\",\"steps\":25,\"cfg\":1,\"shift\":\"6/3\",\"audio\":true,\"tela_timing_mode\":\"frames\",\"frames\":120,\"seconds\":5,\"fps\":24}"}},
  {"type":"connect","source":"START_IMAGE_ID","target":"$tela"},
  {"type":"update_node","nodeId":"$tela",
   "data":{"referenceMode":"first_frame"}},
  {"type":"read","nodeIds":["$tela","START_IMAGE_ID"]}
]}}
```

首次核验可能依次经过运行包、共享资源、模式权重。读到“核验完成”仍需等待生成、保存和成片。权重缺失先按错误提示核对量化版本与用途，不能循环提交。

## 5. 云端视频

从目标连接实际的模型菜单核对支持的模式、参考种类、总数量、时长、画幅、分辨率和声音。以下假设已确认支持 5 秒、720p、16:9 首帧。换成所选接口的真实值再运行。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-cloud-UNIQUE",
"actions":[
  {"type":"add_node","nodeType":"video","alias":"cloud",
   "data":{"title":"云端 · 海岸","inputMode":"generate","provider":"openai","model":"VIDEO_MODEL_ID","aspectRatio":"16:9","aspectRatioSource":"manual","resolution":"720p","duration":"5","referenceMode":"first_frame","prompt":"保持海岸线与构图，镜头水平向右平移，浪花向岸边铺开。","connectionId":"CONNECTION_ID",
   "inputJson":"{}"}},
  {"type":"connect","source":"START_IMAGE_ID","target":"$cloud"},
  {"type":"update_node","nodeId":"$cloud",
   "data":{"referenceMode":"first_frame"}},
  {"type":"read","nodeIds":["$cloud","START_IMAGE_ID"]}
]}}
```

- 需要起止画面用 `first_last_frames`，多素材在界面“选择参考”中逐项核对。仅按所选线路使用 `omni_reference`、`reference-to-video` 或 `video-to-video`。同名 H3 的中转、原生线路能力可能不同，不能套用本地数量上限。
- 云端 H3 看具体型号的固定清晰度、时长和参考模式。Seedance 看首帧、首尾帧、多参考、画幅和格式。Grok 看编辑、续写与关键帧。万相看首帧、参考音色和自动时长。选项只在相应控件实际可用时设置。跟随源片时核对真实源视频长度，自动时长只在线路明确提供时选用。
- 保持用户指定线路，切换后复查画幅是否仍可用。API 模型列表成功只证明能读取目录。远端已接单而返回超时时查现有任务，避免重复扣费。

## 6. 已有成片的工具和小控件

先 `bbtv_live_read` 确认源节点、当前选中的 `data.video.url` 与历史版本。要切换历史用 `node.media-select` 的 `params.index`，从 0 开始。然后读取该节点的可用动作。

```json
{"name":"bbtv_live_actions","arguments":{"clientId":"WINDOW_ID","nodeIds":["SOURCE_VIDEO_ID"]}}
```

在 `catalog` 查动作 ID、`execution` 和 `parameters`，在 `nodes[].actions` 查 `available / reason`。以下以替换人物为例。只替换脸用 `kind:"face"`。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"WINDOW_ID","requestId":"video-replace-UNIQUE","actionId":"video.replacement","nodeId":"SOURCE_VIDEO_ID","params":{"kind":"character"}}}
```

`dispatched:true` 只确认已触发入口。先看新增节点、任务和面板。若需继续操作面板，用下面的快照找到对应可见按钮，再用它的本次短 ID 操作。每次操作后重新取快照。

```json
{"name":"bbtv_live_ui","arguments":{"clientId":"WINDOW_ID","operation":"snapshot"}}
```


```json
{"name":"bbtv_live_ui","arguments":{"clientId":"WINDOW_ID","requestId":"video-panel-UNIQUE","operation":"click","target":"CURRENT_BUTTON_ID"}}
```

文本框用 `fill` 和字符串 `value`，原生下拉框用 `select` 和实际选项值，自定义菜单先点击展开再点选。不要复用上一次快照的短 ID。下表中除明确列出的参数，`params` 使用空对象。倍率、时间范围、机位、音量等通过实际面板设置，未显示的控件不要写成虚构参数。

| 用户想做什么 | `actionId` | 后续操作和完成标志 |
|---|---|---|
| 当前画面转图片 | `video.capture-frame` | 先定位播放头、暂停，再截帧。检查新增图片与目标瞬间，无法控制播放头时请用户定位 |
| 复刻 | `video.recreate` | 分配人物、场景、物品、风格参考，选原声策略。检查每镜头和最终合成 |
| 重拍或换机位 | `video.remake` | 选片段、分镜方式。若有“原景换机位”，可指定机位图或填机位描述，选保留原声或按提示生成。读回原片段、参考帧、新机位与重拍草稿，逐镜确认后再合成 |
| 片尾接着拍、连续长视频 | `video.append`、`video.continuum` | 接续检查尾帧衔接。连续长视频检查各段衔接、拼接结果、总时长和音轨 |
| 人物或人脸替换 | `video.replacement` | 只传 `kind`，面板选身份、目标范围与原声，核对目标人物、旁人、遮挡和嘴型 |
| 人物白模、深度、同时提取 | `video.white-model`、`video.depth`、`video.structure` | 仅 `video.structure` 传 `output` 为 `white-model`、`depth` 或 `both`。检查对应结构视频 |
| 放大、插帧、修脸 | `video.upscale`、`video.interpolate`、`video.face-restore` | 按实际面板选模型和参数，核对尺寸、帧率或脸部。仅改像素尺寸用“更多 → 缩放”，需界面可见 |
| 抠图、剪辑、变速、静音 | `video.matting`、`video.trim`、`video.speed`、`video.mute` | 依次检查边缘、起止时间、成片时长、静音结果。若进入独立窗口，不在原画布盲点 |
| 字幕、去字幕、多帧提示词 | `video.subtitles`、`video.remove_subtitles`、`video.describe` | 分别核对文字时间轴、擦除区域或文字结果。提取提示词不会生成新视频 |
| 提取音频、音视频分离、分离人声伴奏 | `video.extract_audio`、`video.separate_audio`、`video.vocal_separation` | 部分版本直接处理，先查出边。预期分别是 1 条音轨、音轨加静音视频、人声和伴奏两条音频。核对原片保留 |
| 配乐与对白、声音库 | `video.mix_audio`、`video.voices` | 选声音来源与时间位置，核对音量和同步。仅打开声音库不改变原片 |
| H3 后置二采 | `video.refine` | 仅限当前节点实际生成的普通本地 H3 视频，且首轮缓存匹配本次 `lastRunId`。动作控制、导入片、Tela、过期缓存不可套用 |

## 7. 从草稿到真实成片

生成前检查目标节点、完整提示词、模型、引用顺序、声音、时长及画幅。以下接第 2 节首尾帧例子，`DRAFT_ID` 换成真实草稿 ID。文生视频无引用时用空数组。目标画布有用户其他等待任务时，先核对启动范围，避免一并派发。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"WINDOW_ID","requestId":"video-start-UNIQUE",
"actions":[
  {"type":"generate","nodeId":"DRAFT_ID","intent":"new","referenceNodeIds":["START_IMAGE_ID","END_IMAGE_ID"]},
  {"type":"queue","operation":"start"}
]}}
```

记录返回的实际节点与任务，读取队列。查询按节点筛选时把 `nodeId` 写在 `params` 内。查询全部当前画布任务用空对象。轮询换新请求编号，避免读到旧回执。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"WINDOW_ID","requestId":"video-status-UNIQUE","actionId":"queue.status","params":{"nodeId":"RESULT_NODE_ID"}}}
```


```json
{"name":"bbtv_live_read","arguments":{"clientId":"WINDOW_ID","nodeIds":["RESULT_NODE_ID"]}}
```

- 将 `items` 中实际的 `nodeId / resultNodeId / runId` 与节点对应。队列记录可能有限，查不到时再读当前图谱，不能据此重发。等待、挂载、采样和保存都还没有完成。
- 检查本次 `data.status` 为 `success`、`data.video.url` 存在并属于本次运行。记录能读到的时长、尺寸和实际模型。历史上已有视频的节点，还要核对新运行 ID 或新结果。图片缩略图工具不能预览视频。
- 失败读 `data.errorMessage`、`stage` 和任务错误。缺权重按名称准备，引用断开先修线，时长被拒检查 `seconds / frames` 和设备上限。显存不足先查在跑任务和低显存设置，改变用户指定清晰度、时长或模型前取得同意。
- 批次首错时读回已执行部分。等待项用 `queue` 的 `cancel` 加 `nodeId`，运行项用 `cancel_run` 加 `nodeId`。暂停只停后续派发。超时或取消未确认时先查原任务。
- 交付前执行 `save`，用 `node.focus` 定位成片，给出实际画布链接、节点标题与已验证结果。未试听、未播放的部分如实标明。任务完成或交还用户时用 `bbtv_live_control` 的 `end` 结束控制。

