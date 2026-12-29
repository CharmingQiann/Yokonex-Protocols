# Android 与 iOS 7.4.8 协议对照

[首页](../README.md) · [接收表](../Bluetooth/RX.md) · [待确认项](coverage.md) · [脚本定位数据](cross-platform.json)

Android 712 与 iOS 1168 均包含 25 个广播名（含别名）。

| 内容 | Android | iOS | 已查明的范围 |
| --- | --- | --- | --- |
| [扫描与连接](../Bluetooth/蓝牙连接与通知.md) | NativeBleManager、b552 | YKBleManager、dfeb | Android 的 advertisData 取扫描记录，iOS 取厂商数据。deviceId 来源、MTU 返回和默认写法也有差异 |
| [锁具](../Bluetooth/智能锁.md) | e17d | 9692 | 七个名称均出现，YS04 过滤 FF12 |
| [训练器](../Bluetooth/训练器.md) | a0bc、1cd0、f421 | aed3、166e、f23a | 07 第二组为绿线，08 第二组为红线，各 100 点。页面查询、重绘与设备计数分别处理 |
| [泵与口塞](../Bluetooth/泵与口塞.md) | 8dbf、31ca、391a | 099a、d0b7、2e3d | 35 15 的 a、b 位置随角色互换。35 16 单独分发，无法从本地计时推断单位 |
| [豌豆荚](../Bluetooth/豌豆荚.md) | 8dbf、3b7c、ba63 | 099a、5e1d、f214 | 页面事件与共享报告对电量、夹力的接收条件不同 |
| [吸奶器](../Bluetooth/吸奶器.md) | 3b7c、b61f | 5e1d、cde3 | 分侧长度、压力过期、分片重组一致。两端原生层均可识别 S 24 的队列分支 |
| [跳蛋与飞机杯](../Bluetooth/跳蛋与飞机杯.md) | 8dbf | 099a | PJ 的电量事件先刷新电量，再与节拍共用节流记录 |
| [电击器](../Bluetooth/电击器.md) | 17a2、6063 | 8d69、ddf8 | 六轴为有符号大端，独立于游戏状态快照 |
| [游戏桥接](../Instant%20Messaging/IM_basic.md) | 24b0、a5f5 | fbab、f5f7 | 两端均区分本地状态和传感器事件。没有在线验证消息送达 |
| [固件入口](../Bluetooth/中控与固件更新.md) | 0155 | 未定位 | Android 包中预留的 iOS 回调不足以证明 IPA 提供该入口 |

## 模块定位

两端 app-service.js 分别含 2713、2701 个 Webpack 模块。以 Android 为起点，按字符串、数字、属性名和运算符频次定位，再核对字段、条件、单位、事件与模板。相似度仅用于定位。

[定位数据](cross-platform.json) 中的 75 对脚本包括 73 对 app-service.js 模块、一对 app-confusion.js 模块和一对独立 game_actions.js。另列四份 app-view.js 模板片段，覆盖口腔内压力、咬合力、夹紧力和节点间隔。Android 0155 未计为双端配对。广播名命中只记录字符串出现的位置，不能证明当前固件支持。

两端的 `app-config-service.js` 内容逐字节相同。原生层分别核对了 iOS 主程序的 Objective-C 方法表、符号与 ARM64 指令，以及 Android 的 `classes3.dex` 蓝牙插件。文件偏移只适用于索引中记录的样本。
