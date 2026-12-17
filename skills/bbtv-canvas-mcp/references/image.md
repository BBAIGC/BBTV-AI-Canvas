# 图片、多角度与全景

只执行用户要求的分支。先按[连接与版本识别](mcp-operations.md#连接与版本识别)在可见窗口开始控制，选好画布。下文每个代码块是一条 `tools/call` 的参数。若客户端已选工具，只填 `arguments` 内的字段。把 `window-id`、`photo-id`、`result-id`、控件号和路径换成当前真实值，每个新操作另给唯一 `requestId`。

| 用户目标 | 从这里开始 |
| --- | --- |
| 从文字生图、按图修改、合并两张图 | [选模型和建图](#选模型和建图) |
| 保持人物或商品，改变拍摄方向 | [多角度](#多角度) |
| 三视图、九宫格、拆出其中一格 | [资产图与角度分离](#资产图与角度分离) |
| 可旋转的场景全景图 | [360 全景](#360-全景) |
| 放大现有图片、修复细节 | [高清和细节增强](#高清和细节增强) |
| 裁剪、旋转、标注、抠图、图层、补光、修脸 | [图片小工具](#图片小工具) |
| 生成、查看、换一张、重试 | [提交与核验](#提交与核验) |

## 选模型和建图

**先检查目录。** 用 `bbtv_live_batch` 查模型与当前画布。缺少本地资源时按[主技能](../SKILL.md)准备并重新检查。云端要确认用户允许把素材送到所选连接。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"window-id","requestId":"img-check-01","actions":[{"type":"models"},{"type":"read"}]}}
```

1. 本地选 `comfyui`，核实已连接、模型可用、`modes` 支持任务。需要保留身份或构图时优先选具有原生编辑能力的模型。标为 `reverse-prompt` 的路线仅提供反推后生成，不能当作直接编辑。
2. 云端按 `cloud.connections` 找已启用的图片模型，`provider` 用 `openai` 时配上对应 `connectionId` 和真实 `model`。同名线路分别核实。不要把本地步数、采样器或 LoRA 复制到云端。
3. 比例是宽比高，`16:9` 横、`3:4` 竖。手动指定尺寸时用 `imageSizeSource:"manual"`，未要求固定尺寸的图生图可沿用原图比例。普通图片先让模型根据比例和档位算尺寸，改档时检查 `inputJson` 是否还带旧宽高。实际可选档位看本机模型菜单。

| 本地模型示例 | 适用场景 | 参数起点 |
| --- | --- | --- |
| `studio:minimax-h3-image` | 人像、商品、参考图编辑 | 用 4MP 看构图，按要求选 9MP 或 16MP。常规 6 步、CFG 1、`euler_ancestral`、`sgm_uniform` |
| `studio:qwen-2.1` | 多图编辑、建筑参考、本地全景 | 标准版常规 25 步、CFG 1、`euler`、`simple`。普通图按目录选 1K、2K 或 4K |
| `studio:qwen-2.1-turbo` | 用户选用加速版时快速试图 | 常规 8 步、CFG 1，核对该版本实际支持的模式 |
| `studio:z-image` | 文生图 | 常规 8 步、CFG 1。若要求原生图生图，先核实编辑能力 |
| `studio:moss-image-edit` | MOSS 图片编辑 | 常规 30 步、CFG 4、`euler`、`simple`。与 MOSS 文生图分开选 |

**文生图。** 用 `bbtv_live_batch` 建一个草稿。标题、模型、提示词写在 `data` 内。`inputJson` 用 JSON 对象字符串兼容旧版。此例只建节点，读回后再[提交](#提交与核验)。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"window-id","requestId":"img-text-02","actions":[{"type":"add_node","nodeType":"image","alias":"poster","data":{"title":"山谷茶园","provider":"comfyui","model":"studio:minimax-h3-image","generationMode":"text-to-image","sceneMode":"text-to-image","prompt":"清晨薄雾中的山谷茶园，石阶通向木屋，柔和逆光，写实摄影。","aspectRatio":"16:9","resolution":"4MP","imageSizeSource":"manual","inputJson":"{\"steps\":6,\"cfg\":1,\"seed\":42}"}},{"type":"read","nodeIds":["$poster"]}]}}
```

**图生图。** 已有图片直接读节点。素材还在磁盘时，先用 `bbtv_live_import` 导入用户指定的本地文件，一次一张。记录返回的真实节点 ID。

```json
{"name":"bbtv_live_import","arguments":{"clientId":"window-id","requestId":"img-import-03","path":"<用户指定的水壶图片绝对路径>","nodeType":"image","title":"水壶原图"}}
```

用 `bbtv_live_batch` 新建结果，先接主体再接场景。下例 `photo-id` 是图一的实际 ID，`scene-id` 是图二的实际 ID。替换时连提示词内的 ID 一起替换。只有一张参考时去掉第二条连线、第二处引用和对应读回 ID。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"window-id","requestId":"img-edit-04","actions":[{"type":"add_node","nodeType":"image","alias":"product","data":{"title":"窗边产品照","provider":"comfyui","model":"studio:qwen-2.1","generationMode":"image-to-image","sceneMode":"image-to-image","aspectRatio":"3:4","resolution":"2K","imageSizeSource":"manual","prompt":"保留 @{{photo-id}} 的水壶外形、颜色和标记，放在 @{{scene-id}} 的窗边木桌上，沿用第二张图的光线。","inputJson":"{\"require_native_image_edit\":true,\"seed\":42}"}},{"type":"connect","source":"photo-id","target":"$product"},{"type":"connect","source":"scene-id","target":"$product"},{"type":"read","nodeIds":["photo-id","scene-id","$product"]}]}}
```

核对实际连线顺序、图像 URL、模型和提示词，之后提交结果节点。只改 `referenceNodeIds` 无法补建连线。若参考图顺序错，按[模板与素材状态](mcp-operations.md#模板与素材状态)中的换图步骤只重排目标入边。不要让上一张生成结果混入新参考。

## 多角度

**1. 选中原图的正确版本。** 用 `bbtv_live_actions` 查 `nodes[].actions` 的 `available` 与 `reason`、`catalog[].parameters`。所有下文图片工具都先做这一步。若节点有多张图，通过 `node.media-select` 传从 0 开始的 `index`，再用 `bbtv_live_image` 确认。

```json
{"name":"bbtv_live_actions","arguments":{"clientId":"window-id","nodeIds":["photo-id"]}}
```

**2. 打开编辑器。** 用 `bbtv_live_invoke` 调 `image.camera`。这个动作只接收空参数，不能把角度直接写入 `params`。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"cam-open-01","actionId":"image.camera","nodeId":"photo-id","params":{}}}
```

**3. 按当前控件操作。** 用 `bbtv_live_ui` 取快照。根据 `label` 和禁用原因找本面板的控件。下面的 `u31`、`u42`、`u51` 仅示意。每次切模型、主体或展开菜单后重取快照。

```json
{"name":"bbtv_live_ui","arguments":{"clientId":"window-id","operation":"snapshot"}}
```

用 `bbtv_live_ui` 点击「单物体」。人物选「人物」，建筑见下表。下拉框可对真正的 `select` 或 `combobox` 用 `operation:"select"`，值取快照中的可用选项。自绘按钮按快照分两次点开和选择。

```json
{"name":"bbtv_live_ui","arguments":{"clientId":"window-id","requestId":"cam-subject-02","operation":"click","target":"u31"}}
```

用 `bbtv_live_ui` 将「相机方位」填为 60，数值以字符串传入。重复同一方法分别填俯仰与景别，重读 `value` 确认。找不到滑杆时用面板提供的预设。

```json
{"name":"bbtv_live_ui","arguments":{"clientId":"window-id","requestId":"cam-orbit-03","operation":"fill","target":"u42","value":"60"}}
```

| 场景 | 面板组合 | 验收重点 |
| --- | --- | --- |
| 人物侧面 | 人物 → 肖像细节，方位 90、俯仰 0、景别 5 | 五官、发型和服装保持同一人 |
| 商品斜俯拍 | 单物体 → 产品外观，方位 60、俯仰 30、景别 5 | 标记清晰，支撑点与边缘无增删 |
| 人物仰拍 | 使用支持自由角度的模型，方位 0、俯仰 -30、景别 5 | 视点降低，原姿势、面部特征不变 |
| 建筑按机位导图换视角 | 标准 Qwen Image 2.1 → 建筑 → 空间格局 → 准备室内视角 | 原图保持在第一位，额外接一张内容不同的目标机位导图。核对 AnyAngle 配套、门窗和家具位置 |

通用方位 0～345，每档 15 度，俯仰 -80～90。Qwen 专用机位 LoRA 生效时，方位 0～330、俯仰 0～90，均按 30 度调整。景别滑杆 0、5、10 分别对应远、中、近。补充要求先开面板上的提示词开关再填，镜头选项按实际可用状态选择。建筑双图流程仅适用于上述 Qwen 室内路线。

**4. 用 `bbtv_live_ui` 点击「生成新视角」或「准备室内视角」。**

```json
{"name":"bbtv_live_ui","arguments":{"clientId":"window-id","requestId":"cam-prepare-04","operation":"click","target":"u51"}}
```

此版本先准备相连节点。读图找到新增「多角度」节点，查 `imageTool.sourceNodeId`、模型、`inputJson` 中的 `camera`、主体及引用。建筑导图用 `connect` 接到该节点。等待用户补充缺失的机位导图，不要重复连接同一张图。确认节点空闲且未入队后再提交。需要三张独立角度时，每次从同一张原图准备一个新视角，保持同一模型、提示词与画幅。

## 资产图与角度分离

**在同一张图里展示多个角度。** 用 `bbtv_live_invoke` 调 `image.asset`。只传目录支持的一个 `presetId`。记录 `resultNodeId`，读回新草稿及模型。确认生成任务尚未入队后执行[提交](#提交与核验)。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"img-grid-05","nodeId":"photo-id","actionId":"image.asset","params":{"presetId":"camera-grid"}}}
```

| 用户需要 | `presetId` 选择 |
| --- | --- |
| 明确视角数量 | 横向三视图 `three-view`、横向六视图 `six-view`、九宫格 `camera-grid` |
| 人物资产 | 角色设定板 `character-sheet`、脸部三视 `face-three-view`、脸部四视 `face-four-view`、人物细节 `character-detail-four-view`、正背面与肖像 `front-back-portrait` |
| 其他素材 | 场景设定 `scene-sheet`、产品设定 `product-sheet`、白底 `white-background`、剧情四格 `story-four-panel`、25 格分镜 `story-25-panel` |
| 调光或质感 | 电影光 `cinematic-light`、柔光 `relight-soft`、轮廓光 `relight-rim`、棚拍 `relight-studio`、自然肤质 `portrait-natural`、清晰肤质 `portrait-detail` |
| 延展时间 | `time-forward` 准备首帧后续 3 秒，`time-backward` 准备尾帧前序 5 秒。返回视频草稿，按视频步骤复核模型与时长 |

**从成品拼图中拆出几格并放大。** 用 `bbtv_live_invoke` 调 `image.angle-separate`，传拼图成品的节点 ID。只要无生成的几何切分时选择下面的 `image.transform` 网格模式。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"img-split-06","nodeId":"grid-result-id","actionId":"image.angle-separate","params":{"mode":"upscale","quality":"standard","selectAll":false}}}
```

用 `bbtv_live_ui` 重读「网格行数」「网格列数」，九宫格选 3 行 3 列，核对每格边界后点需要的「选择视图」。放大可选标准或快速，再选实际模型与倍率。要重绘单格则选 `regenerate`，确认生成比例和分辨率。点「放大视图」或「重新生成」后检查队列和实际新增节点，逐格核对主体和数量，已入队的不要再发 `generate`。

## 360 全景

原图需能体现空间。单张换机位用多角度。要能环视的整张球面图，使用专用全景流程。

**本地。** 先确认标准 Qwen Image 2.1 与 `pano360_qwen21_edit_v1.safetensors` 可用。用 `bbtv_live_batch` 新建独立结果，连接 1～3 张同一位置的参考图。传 `panorama_360:true`，将场景补充写入 `panorama_scene`，保留与节点一致的 `panorama_resolution`。本地流程会自动组合全景提示和 LoRA。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"window-id","requestId":"img-pano-07","actions":[{"type":"add_node","nodeType":"image","alias":"sphere","data":{"title":"客厅全景","provider":"comfyui","model":"studio:qwen-2.1","generationMode":"image-to-image","sceneMode":"image-to-image","prompt":"保持窗户朝向和家具位置，补齐身后空间。","imageSizeSource":"manual","aspectRatio":"2:1","resolution":"2K","inputJson":"{\"panorama_360\":true,\"panorama_scene\":\"保持窗户朝向和家具位置，补齐身后空间。\",\"panorama_resolution\":\"2K\"}"}},{"type":"connect","source":"photo-id","target":"$sphere"},{"type":"read","nodeIds":["photo-id","$sphere"]}]}}
```

本地 1K、2K、4K 分别为 1024×512、2048×1024、4096×2048。回读后按[提交](#提交与核验)执行，参考 ID 只列实际连接的原图。标准模型与 Turbo 版不能互换。

**云端。** 用 `select_nodes` 选图，用 `bbtv_live_ui` 取快照，打开实际可见的全景入口，选云端、已启用且支持全景的连接及模型，再从实际菜单选择分辨率，保留内置投影要求。模型能普通生图不代表全景可用。若入口未出现，重新取快照查禁用原因。缺少专用动作时不要编造 `image.panorama`。

**验收。** 读回结果的 `image.panoramaProjection` 是否为 `equirectangular`、原图宽高是否为 2:1。检查接缝、天顶、地面和家具是否重复。浏览器窗口比例与球面文件的比例独立。仅看缩略图不能确认旋转体验，缺少可调用的查看控件时明确说明未验证环视。

## 高清和细节增强

**只放大。** 用 `bbtv_live_actions` 查 `upscaleModels` 中可用的真实 ID。以下 `bbtv_live_invoke` 示例仅适合目录确有 `studio:seedvr2` 且可用的情况。需要先看面板时将 `params` 改为 `{"mode":"open"}`。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"img-up-08","nodeId":"photo-id","actionId":"image.upscale","params":{"mode":"queue","model":"studio:seedvr2","options":{"scale":2}}}}
```

按倍数时通常选 2、3 或 4，按目标长边可换成 `targetEdge:"longest"` 和 `targetPixels:4096`，短边用 `shortest`。两种方式选一种。检查原图尺寸与模型限制，目标边长会覆盖倍率。`upscaleProfile:"animation"` 只给匹配的动画放大模型。

**修复纹理。** 用 `bbtv_live_invoke` 调 `image.detail-enhance`，需要可用的 H3 Image。自然保真可用下面的参数。用户要求只提高像素尺寸时用上一节放大，生成式增强可能改变小字和纹理。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"img-detail-09","nodeId":"photo-id","actionId":"image.detail-enhance","params":{"mode":"queue","presetId":"natural","resolution":"4MP","options":{"steps":6,"cfg":1}}}}
```

两个 `mode:"queue"` 示例均已请求入队。核对结果 ID 和队列后仅执行 `queue/start`，无需再次 `generate`。

## 图片小工具

用 `bbtv_live_invoke` 打开原图裁剪面板。需要其他模式时只替换 `mode`，动作不接受任意像素坐标。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"img-crop-10","nodeId":"photo-id","actionId":"image.transform","params":{"mode":"crop"}}}
```

下表每次选一项，用同一工具替换 `actionId` 并生成新请求号。未列参数时传空对象。打开后按[多角度](#多角度)中的快照步骤查实际控件。

| 动作 | 操作和完成标志 |
| --- | --- |
| `image.transform` | `mode` 选 `crop` 裁剪、`grid` 宫格切分、`rotate` 旋转或 `annotate` 标注。确认范围、行列、方向或图层后应用，读回结果数量和尺寸 |
| `image.edit`、`image.recreate` | 前者打开编辑，后者按原图复刻。核对编辑范围或复刻所用的识别与图片模型，再看新节点与任务状态 |
| `image.asset` | `presetId` 选 `erase-object` 擦除、`redraw-detail` 局部重绘时先进入蒙版面板。确认区域后填写修改内容。扩图用 `outpaint`，核对新增边界 |
| `image.remove-background`、`image.layers` | 前者处理背景，后者选择分层方式和图层数。核对边缘和透明区域，分层逐张计数。JPEG 缩略图不能证明透明通道 |
| `image.lighting`、`image.face-restore` | 先确认目标图片，再按面板调整灯光方向与强度或选择修脸参数。核对肤色、五官和原有布光 |
| `image.refine` | 仅对支持二采且当前节点实际成功生成的 Krea2 或 MOSS 结果使用，以动作可用性为准。原图发生变化时重新从结果打开 |
| `image.watermark` | 对用户有权处理的原图进入去水印界面，检查处理范围，核对周边纹理 |
| `image.compare`、`image.reverse-prompt` | 核对对比节点两侧的实际素材，或核对反推后得到的文本与原图特征 |
| `image.preview`、`image.download`、`image.copy-image`、`image.copy-prompt` | 根据用户要求分别预览、下载、复制图片或提示词。仅返回入口调用成功时，不宣称已取得本机文件或剪贴板内容 |

需要手绘蒙版、精确拖动或确认像素细节，而快照没有可操作目标时，保留已准备的节点与面板，说明还需在画布上完成的具体一步。不要凭空填写控件号或执行脚本。

## 提交与核验

1. 用 `bbtv_live_read` 指定目标和来源的真实 ID。确认目标画布、草稿模式、引用和清晰度。用 `queue.status` 核对没有重复任务及无关待启动任务。

```json
{"name":"bbtv_live_read","arguments":{"clientId":"window-id","nodeIds":["photo-id","result-id"]}}
```

2. 仅对已准备且未入队的草稿，用 `bbtv_live_batch` 提交一次。下例对应两张输入。文生图改为空数组，单图只保留真实原图 ID。已有入队任务仅保留第二条 `queue` 动作。若用户只要准备节点，跳过此步。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"window-id","requestId":"img-run-11","actions":[{"type":"generate","nodeId":"result-id","intent":"new","referenceNodeIds":["photo-id","scene-id"]},{"type":"queue","operation":"start"}]}}
```

3. 用 `bbtv_live_invoke` 检查任务。生成可能产生新节点，按返回的真实结果 ID 再读。只在成功、媒体存在且对应本次运行时交付。失败读 `errorMessage` 和缺项，超时先查任务与画布，不重复扣费或入队。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"window-id","requestId":"img-queue-12","actionId":"queue.status","params":{"nodeId":"result-id"}}}
```

4. 用 `bbtv_live_image` 取本机图片预览，核对当前选中图、原图尺寸与用户要求。它返回 JPEG 缩略图，原图另用下载操作。最后保存画布，按主技能结束控制并交付。

```json
{"name":"bbtv_live_image","arguments":{"clientId":"window-id","nodeId":"result-id","maxEdge":1024}}
```

用户要重做原节点时，先确认确为该节点生成的结果，才用 `intent:"regenerate"`。保留原结果再出一张用 `variant`，复用原输入。导入、复制、粘贴的图片属于参考资产，按图生图流程保留原图。
