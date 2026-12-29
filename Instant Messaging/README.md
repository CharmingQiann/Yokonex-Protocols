# 役次元游戏 IM 协议

[仓库首页](../README.md) · [消息字段](IM_basic.md) · [常见问题](troubleshooting.md) · [官方接入文档](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Instant%20Messaging/README.md)

游戏 → 腾讯 IM → 役次元 App → 蓝牙设备。游戏指令 ID 由配置定义，与蓝牙命令字分开。

## 连接流程

1. 在 App 配置游戏和动作，取得游戏唯一码。
2. 第三方生成连接标识和二维码，用户在 App 扫码确认（1b66、37ef）。
3. 核对领取状态，用同一会话的身份和凭据登录 IM。
4. App 按配置分发动作。消息到达、蓝牙写入、设备应答分别记录。

[扫码和登录原文](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Instant%20Messaging/README.md#L64-L181) · [命令及开发中字段](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Instant%20Messaging/README.md#L182-L247) · [官方 HTTP / WebSocket 桥接](https://github.com/YCY-YOKONEX/API-bridge)

## 设备映射

| 消息中的设备名 | App 类别 | 蓝牙协议 |
| --- | --- | --- |
| `estim` | 电击器 | [电击器](../Bluetooth/电击器.md) |
| `enema` | 泵 | [泵与口塞](../Bluetooth/泵与口塞.md) |
| `vibrator` | 跳蛋 | [跳蛋与飞机杯](../Bluetooth/跳蛋与飞机杯.md) |
| `stroker` | 飞机杯 | [跳蛋与飞机杯](../Bluetooth/跳蛋与飞机杯.md) |

映射取自 7.4.8 的 `1b66.game_metadata` 分支。其他设备的 IM 支持待核实。
