# 查找、下载和核对本地模型

本页适用于用户点名下载、安装或核对本地模型。用户只问能不能用、要求检查模板或要求出图时，先查缺项。有大文件需要下载、另装运行环境或接受许可时，按用户实际授权执行。

## 1. 先核对窗口和工具

沿用[会话控制流程](mcp-operations.md)选中真实可见窗口，在同一控制会话中操作。以下示例把 `窗口ID` 换成 `bbtv_live_status` 的实际 `clientId`。所有新调用，包括每次查询进度，都使用新的 `requestId`。单条操作的结果读 `structuredContent.results[0]`。

```json
{"name":"bbtv_live_actions","arguments":{"clientId":"窗口ID"}}
```

在 `catalog` 和 `canvas` 中确认有 `model.list`、`model.status`、`model.download`，且各自 `available` 为真。旧版缺动作时，使用已发现的设置入口和 `bbtv_live_ui`，按界面进入「设置 → 模型与引擎 → 模型」。只点击当前窗口实际列出的选项，遇到许可或覆盖确认由用户处理。下载动作可在画布上直接调用，先完成或关闭已有弹窗。

先查引擎能否执行用户所需的生成模式。若模型已经可用，直接继续原任务。

```json
{"name":"bbtv_live_batch","arguments":{"clientId":"窗口ID","requestId":"resource-models-01","actions":[{"type":"models"}]}}
```

- 生成时查 `comfyui.models` 的 `id`、`available`、`reason`、`modes`。普通本地工作流还需核对 `comfyui.connected`。云端模型要核对接口及对应权限。
- 下载时用下面的 `bundleId`。例如 H3 基础配套可为 `studio:minimax-h3:base`，Tela 量化配套可为 `tela:int8:ref2va`。都需从本机目录核实，不按名称猜编号。

## 2. 搜索并核对文件

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-find-02","actionId":"model.list","params":{"query":"qwen-2.1","group":"image","page":1}}}
```

`query` 按名称、编号或文件名匹配。可省略 `group` 跨分类搜索，也可指定 `image`、`video`、`audio`、`language`、`upscale`、`3d`、`lora` 或 `support`。只读 `items` 中符合需求的行。每页 12 个，`hasMore:true` 时按需加页。若有标准、Turbo、不同量化或不同参考方式，按用户指定的模式选择。无法确定时先说明差异。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-check-03","actionId":"model.status","params":{"bundleId":"studio:qwen-2.1"}}}
```

| 字段 | 怎么用 |
| --- | --- |
| `totalFiles`、`totalBytes` | 该组配套的文件数和总大小。 |
| `missing`、`unknown` | 缺失或大小不匹配的数量，以及无法判断的数量。两项为 0 表示清单中的文件大小匹配。仍需回查引擎。 |
| `pendingBytes`、`pendingFileIds` | 待检查或补齐的最大文件字节合计及前 24 个编号。可复用的文件会减少实际流量，单独安装的运行环境另计。 |
| `sources` | 待处理文件共同支持的来源。优先使用 `auto`，只有返回相应值才指定 `modelscope` 或 `huggingface`。网盘按界面指示手动导入。 |
| `requiresReview`、`downloadEnabled` | 需查看许可、登录或暂停下载时停止提交。没有合适的完整下载源时查看模型设置。 |
| `job` | 当前或近期任务。已有任务时先读状态，不要重复下载。 |

## 3. 预览并执行一次

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-plan-04","actionId":"model.download","params":{"bundleId":"studio:qwen-2.1","sourcePreference":"auto"}}}
```

`needsConfirmation:true` 表示当前仅预览。说明型号、来源和待核大小。只有用户明确要求下载该模型才传 `confirm:true`。已有明确授权可继续，不必重复询问。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-get-05","actionId":"model.download","params":{"bundleId":"studio:qwen-2.1","sourcePreference":"auto","confirm":true}}}
```

`started:true` 表示已收到任务回执，保存 `job.jobId`。若 `started:false`，读 `reason` 或 `needsConfirmation`。不接受自填地址、路径、任意文件列表、覆盖或许可参数。禁止顺带下载基础包、全部可选包、其他量化版本。

## 4. 跟踪与复验

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-progress-06","actionId":"model.status","params":{"bundleId":"studio:qwen-2.1","jobId":"替换成任务回执中的UUID"}}}
```

- `queued` 或 `running` 时按 `job.progress`、`bytes` 和 `total` 报告进度。隔几秒再查，任务较长时加大间隔。
- `paused` 时保留暂停。遇到 `error`、`canceled` 时停止提交，查看本机下载任务中的错误详情。请求超时或任务号丢失，按第 2 步仅用 `bundleId` 回查，不自动重发。
- `done` 后检查 `missing` 和 `unknown`，再用新 `requestId` 重做第 1 步的 `models`。目录检查按路径和大小判断，下载服务负责传输校验。若仍不可用，按 `reason` 检查引擎、依赖、模型目录或权限，避免把下载完成当作生成成功。
- 恢复原任务时，只有用户已要求生成才提交。完成或交接前按会话规则结束控制。

## 5. Tela 的权重与运行环境

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-tela-07","actionId":"model.list","params":{"group":"video","query":"tela:"}}}
```

在实际返回的配方中选择。文生、首帧或首尾帧选 `fl2va`，多参考或视频重绘选 `ref2va`。量化档按设备能力和用户要求确定。仅要求下载权重时，按第 3 步替换 `bundleId`，省略 `prepareTela`。只补该组权重，不安装或启用运行环境。

用户明确要求同时安装并启用所选 Tela 配方时，先用 `prepareTela:true` 且省略 `confirm` 预览，再提交下例。已有权重时也可能需要另下运行包和启用配方。

```json
{"name":"bbtv_live_invoke","arguments":{"clientId":"窗口ID","requestId":"resource-tela-install-08","actionId":"model.download","params":{"bundleId":"tela:int8:ref2va","sourcePreference":"auto","prepareTela":true,"confirm":true}}}
```

按第 4 步跟踪同一配方。检查 `job.telaStage` 的运行环境准备、启用和完成阶段，再读 `telaReady`。仅当 `telaReady:true`，且 `models` 返回的 `studio:minimax-h3-tela` 可用、支持目标模式时，才能使用[视频操作](video.md)。Pika 适配器单独查配套，不把 LoRA 编号当作 Tela 运行配方。
