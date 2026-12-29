# IM 消息字段

[返回 IM 协议](README.md) · [常见问题](troubleshooting.md)

| 场景 | 标识或字段 | 用途 |
| --- | --- | --- |
| 扫码 | `game_connect` | 区分扫码连接和其他二维码 |
| 扫码 | `game_code`、`connect_id` | 标识游戏与本次扫码会话 |
| 消息 | `token` | 用于核对当前会话，日志中应隐去 |
| 配置 | `game_metadata`、`cmd` | 同步指令定义和设备类型 |
| 动作 | `game_cmd`、`id` | 按指令 ID 查找游戏中的配置 |
| 可选参数 | `payload.reset_strength`、`payload.waveform` | 官方标注开发中，需区分应用版本和实际执行时序 |

## 动作与停止

先核对会话，再分派动作，最后处理可选参数。波形异步查询，reset_strength 不能保证本次无输出。主脚本未见草案中的 _estim_custom_waveform。

暂停时仍处理 `_stop_all`，涉及电击器、泵、跳蛋和飞机杯。其他设备未确认。消息送达不代表设备已停止。

[模块位置](../reference/evidence.json) · [官方 HTTP / WebSocket 转 IM](https://github.com/YCY-YOKONEX/API-bridge)

## 游戏配置与动作消息

Android 7.4.8 的 `1b66._get_msg_im` 按对象字段读取。外层 `cmd` 为数组，泵配置内的 `cmd` 为字符串。

| 所在消息 | 字段 | 解释 |
| --- | --- | --- |
| 通用 | `code` | `game_metadata` 配置、`game_cmd` 动作、`game_info` 数值型动作 |
| 通用 | `token` | 与当前游戏会话核对，通过才进入本页分派 |
| `game_metadata` | `cmd[]` | 配置数组。不认识的设备类型会被该分支过滤 |
| `cmd[]` 元素 | `id`、`device` | 配置标识与设备类别，后者为 `estim`、`enema`、`vibrator` 或 `stroker` |
| `cmd[]` 元素 | `duration` | 毫秒。该页面换算为 `round(duration / 1000)` 秒 |
| `estim` 元素 | `stop`、`reset_incremental` | 停止标记优先于重置递增值 |
| `estim` 元素 | `incremental`、`intensity`、`channel`、`waveform` | 递增配置、强度、通道和波形。均为配置值，不能直接当作 BLE 字节 |
| `enema` 元素 | `cmd` | `expand`、`shrink`、`pause` 映射到页面动作索引 1、2、3，其他映射到 0 |
| `vibrator`、`stroker` 元素 | `stop`、`waveform` | 停止标记及波形配置 |
| `game_info` | `data` | 由页面转成数字后按游戏配置分派，暂停时跳过 |
| `game_cmd` | `id`、`payload` | 指令标识及可选参数。暂停时该分支只保留 `_stop_all` |

## 页面差异

1b66 直接读 cmd 数组元素。9d3c 游戏 API 页按外层 id、device 识别配置，从 default_settings 取动作参数，异步解析波形。泵的内层 cmd 还支持 fill。

896f 和 f9bc 在会话匹配后将 game_info.data 转为数字，按页面索引分派。索引与蓝牙指令号无固定对应关系。

31a2 的 device.status、device.state、device.sensor 属于 App 内网页桥接，区别于腾讯 IM 消息。能力表不代表已连接或已授权。

## 网页状态与传感器事件

24b0 的 device.state.get 先查状态（电击器另查灯），返回 a5f5 / f5f7 快照，含 deviceId、fields 和 confirmation（notification-only）。无新通知时 fields 可为空或沿用缓存。按各字段 at 判断更新时间。

fields｜每项含 value、at（收到通知时的本地毫秒时间）、source（notification）。6063 的 TD / FJB 型号和版本为十六进制字符串。Android 6063 / iOS ddf8 对 V3 泵 35 15 按原序返回 pressureRaw（两个整数）、temperatureRaw（整数）、unit=null，不含页面字段 a、b、wen。

订阅｜24b0 的 device.state.subscribe 和 sensor.subscribe 共用设备集合。sensor.unsubscribe 移除设备时也停止该 v3 状态推送。仅向活动会话的订阅方分发。

事件｜v3 的 version、event、sessionId 与设备数据同层。device.state 带 deviceId 和 fields，device.sensor 带 deviceId 与六轴。31a2 另发 version 为 2 的传感器事件。
