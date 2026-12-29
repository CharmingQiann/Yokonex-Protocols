# 来源与数据索引

[首页](../README.md) · [平台差异](platforms.md) · [待核实项](coverage.md)

| 文件 | 内容 |
| --- | --- |
| [devices.json](devices.json) | 广播名、角色、服务、商品名映射 |
| [tx.json](tx.json) · [rx.json](rx.json) | 发送与接收字段，字节偏移从 0 开始 |
| [evidence.json](evidence.json) | 官方文件摘要、Android 模块位置、测试样例 |
| [cross-platform.json](cross-platform.json) | Android 7.4.8（712）与 iOS 7.4.8（1168）的 75 对脚本、模板和广播名 |
| [static.json](static.json) | Android 6.7.1、6.8.3、7.4.8 的 98 个去重脚本与模板片段 |
| [offline.json](offline.json) | 28 个候选片段及原生回调，含重复核对与误匹配 |

模块号默认对应 Android，成对时按 Android / iOS 排列。脚本区间按 UTF-16 代码单元计，含起点、不含终点。原生文件偏移另计。样本按摘要区分，未核验发布者签名。

官方规范按代际引用。客户端代码仅反映对应版本和入口，原生代码还原与动态分派可能不完整。旧版仅作对照。测试使用合成数据，未运行目标应用、连接设备或在线服务。

## 官方资料

以下链接固定到[官方仓库的同一版本](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/tree/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49)。代号与设备文档、离线查询页一致。文件摘要见[来源索引](evidence.json)。

- [E1 · Bluetooth/电击器一代.pdf](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Bluetooth/%E7%94%B5%E5%87%BB%E5%99%A8%E4%B8%80%E4%BB%A3.pdf)
- [E2 · Bluetooth/电击器二代.pdf](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Bluetooth/%E7%94%B5%E5%87%BB%E5%99%A8%E4%BA%8C%E4%BB%A3.pdf)
- [T · Bluetooth/跳蛋飞机杯蓝牙通讯.pdf](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Bluetooth/%E8%B7%B3%E8%9B%8B%E9%A3%9E%E6%9C%BA%E6%9D%AF%E8%93%9D%E7%89%99%E9%80%9A%E8%AE%AF.pdf)
- [P · Bluetooth/灌肠机一代.pdf](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Bluetooth/%E7%81%8C%E8%82%A0%E6%9C%BA%E4%B8%80%E4%BB%A3.pdf)
- [IM · Instant Messaging/README.md](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Instant%20Messaging/README.md)
- [IM-B · Instant Messaging/IM_basic.md](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/Instant%20Messaging/IM_basic.md)
- [主页 · README.md](https://github.com/YCY-YOKONEX/YCY-YOKONEX-OpenSource/blob/9345b7e48cfa6b7cfa5f8a6ed0afdce683038d49/README.md)
