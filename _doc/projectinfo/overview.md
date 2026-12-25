# 项目总览

开始开发后请改写本节，让 AI 不用全库扫描就能知道本应用长什么样。

## 标识

- 应用 ID：majing-calc-toolbox（发布后不可改）
- 显示名：码匠计算工具箱
- 版本：由顶箭发布时分配，manifest 中不写 version
- 运行时（php / node / python / electron）：node

## 技术栈

- 语言 / 运行时：Node（平台 Node 24，入口 `server.js`，端口取 `TOPARROW_APP_PORT`，只绑 127.0.0.1）
- 数据库（只用 SQLite）：当前未使用（23 个工具均为本地计算，无持久化需求）；如后续需要只用 SQLite
- 其它依赖：无第三方依赖，仅用 Node 标准库

## 目录结构

```text
./
├── manifest.json      # 平台清单：node 运行时，入口 server.js
├── server.js          # Node 入口：静态服务 + /__health 健康检查
├── index.html         # 工具箱界面：分组导航、搜索、输入与结果展示
├── calc.js            # 纯本地计算核心：23 个工具定义与全部计算逻辑
├── icon.png           # 应用图标（512×512）
├── AGENTS.md
├── lang/
├── _doc/
├── _aiact/
└── …
```

## 功能模块

全部 23 个工具在浏览器本机计算，`calc.js` 提供统一入口 `Calc.run(type, value, extra)`，前端按 `calc.TOOLS` 动态生成入口与搜索索引。

| 模块 | 说明 | 关键路径 |
| --- | --- | --- |
| 网络与地址（4） | 子网掩码 / CIDR、子网等分划分、IPv4 与整数互转、TCP 三次握手 / 四次挥手 | `calc.js` |
| 进制与数值（4） | 进制转换（2–36）、位运算、数据量单位、颜色值换算（含实时预览） | `calc.js` |
| 文本与编码（8） | 字符编码、Base64、URL、Unicode、HTML 实体、JSON、文本统计、命名格式 | `calc.js` |
| 哈希与校验（3） | 字符串哈希、JWT 内容查看、随机串 / UUID 生成 | `calc.js` |
| 时间与正则（4） | Unix 时间戳、时长换算、日期差 / 加减、正则测试 | `calc.js` |
| 工具箱界面 | 分组导航、关键词搜索、示例预填、结果表、颜色实时预览、URL hash 直达 | `index.html` |

## 注意事项

- 本应用在本机顶箭上运行，不部署到云或其它服务器。
- 资源必须本地化，不要引用外部网络。
