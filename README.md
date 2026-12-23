# dsh-seasonal-fx

> DeepSeek Harness (`dsh`) 季节、节日与实时天气氛围特效插件 —— 复刻并升级 Antigravity 对话框上方局部特效层。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## 功能亮点

- **输入框上方的特效层**挂载在 `conversation.input.overlay` 槽位，沿输入框圆角渲染，随深浅主题切换并遵循系统的「减少动态效果」设置。画布支持点击穿透，节日道具支持独立互动。
- **七种主题特效**
  - ❄️ **飘雪（`snow`）**时，雪花沿输入框上沿堆积，右侧有圣诞树、礼盒和雪人。点击圣诞树会撒出带白色拖尾的礼盒，礼盒落稳后会升起不同颜色的光柱。浅色主题采用轮廓更清晰的冰蓝雪花和积雪。
  - 🌟 **平安夜**有暖金星光、弯月与灯笼。点击弯月可以召唤许愿流星。
  - 🎄 **圣诞节**有彩灯松枝边饰、圣诞老人、红鼻驯鹿和姜饼人。点击圣诞老人或飞过的雪橇可以撒出节日宝物。
  - 🌧️ **细雨（`rain`）**：斜向细雨 + 水平静水面与一维阻尼水波涟漪 + 边框通透玻璃折射下滑水珠（右侧约 1/6 宽度渐变，左侧滑落至底面凝珠滴水）。
  - 🌸 **樱花（`sakura`）**：3D 翻滚樱花花瓣 + 零碎花瓣堆体 + 柔焦樱雾光斑角饰。
  - ✨ **萤火（`firefly`）**：夏夜静谧慢漂呼吸萤火虫（2.2s 淡入 / 2.4s 淡出）+ 底部三层密草丛（老草 + 破土新草嫩芽独立增速，30%–45% 达上限后全局停长）。
  - 🍁 **落叶（`autumn`）**：贝塞尔曲线 5 裂红枫 / 银杏 / 尖叶 + 零碎叶堆 + 暖金柔焦角饰，支持面板滑块实时调节落叶与花瓣大小（`60% ~ 160%`）。
- **物理交互与防遮挡设计**：
  - **空闲堆积 + 高度硬上限**：久不发消息时积雪/落叶/草丛缓慢生长，但全部严格限制在 `≤ 14px`，绝不遮挡上方消息与按钮；
  - **打字踩雪弹跳**：输入文字时对应顶边向上迸发细碎粒子/水花，并逐步把局部堆积踩散清除；
  - **发送与切换重置**：发送消息时轻风吹散回落至初始薄层，切换会话或特效时立即清空重置。
- **按季节自动切换 + 到期日机制（复刻 Antigravity）**：
  - 内置四季活动窗口（冬雪 `12-01 ~ 01-15`、春樱 `03-15 ~ 04-30`、夏萤 `06-20 ~ 08-25`、秋叶 `10-01 ~ 11-20`），非活动期自动静默；
  - 自动模式在每年 12 月 24 日和 25 日分别启用平安夜和圣诞节特效。
  - 支持在控制面板设置全局到期日（`YYYY-MM-DD`），超过到期日后自动静默关闭。
- **地区实时天气联动（免 API Key）**：
  - 接入免费开源的 [Open-Meteo](https://open-meteo.com/)，支持中/英文城市名（如 `北京`、`上海`、`Tokyo`、`Los Angeles`），本地缓存 30 分钟；
  - 自动模式优先级：**限时节日 > 实时雨雪天气 > 当季活动窗口 > 自动静默**，并结合当地昼夜自动微调亮度。

---

## 快速部署安装

本插件已内置标准 `dsh.bundle`（`cordis.patch.yml`），安装后自动启用，无需手动修改 YAML 配置。

### 方式一：通过 Git 仓库安装到 `dsh web`（推荐）

```bash
# 1. 克隆仓库并构建
git clone https://github.com/chen21206/dsh-seasonal-fx.git
cd dsh-seasonal-fx
pnpm install
pnpm build

# 2. 安装到 DeepSeek Harness 的 web profile
dsh plugin --profile web add "file:$(pwd)"

# Windows PowerShell（如遇脚本策略限制请用 dsh.cmd）
dsh.cmd plugin --profile web add "file:D:/path/to/dsh-seasonal-fx"

# 3. 启动 dsh web
dsh web
```

### 方式二：安装到 DeepSeek Harness 桌面端（Electron）

> 注意：`dsh` CLI 默认禁止命令行直接修改 `desktop` profile（由 Electron 桌面端独占管理）。

1. 先按上方步骤完成 `git clone`、`pnpm install`、`pnpm build`；
2. 打开 DeepSeek Harness 桌面端，在「设置 → 插件」中安装本地目录，或在退出桌面端后于 `~/.dsh/profiles/desktop/package.json` 中通过 `link:<插件绝对路径>` 挂载并加入 `dsh.profile.bundles`：
   ```json
   {
     "dependencies": {
       "dsh-seasonal-fx": "link:D:/path/to/dsh-seasonal-fx"
     },
     "dsh": {
       "profile": {
         "bundles": [
           "@deepseek-ai/dsh-base",
           "@deepseek-ai/dsh-web-app",
           "dsh-seasonal-fx"
         ]
       }
     }
   }
   ```
3. 重启 DeepSeek Harness 桌面端即可生效。以后修改源码只需在插件目录重新运行 `pnpm build` 并刷新桌面端即可。

### 更新已安装的插件

在原克隆目录执行 `git pull --ff-only`、`pnpm install` 和 `pnpm build`。Web 端使用 `file:` 安装的用户，用原来的命令重新添加该目录，再重启 `dsh web`。桌面端使用 `link:` 的用户重启 DeepSeek Harness 即可。如果通过桌面界面安装了本地副本，用同一目录重新安装后再重启。

[查看更新日志](CHANGELOG.md)

### 卸载插件

```bash
dsh plugin --profile web remove dsh-seasonal-fx
```

---

## 使用说明

进入任意对话后，点击输入框右下角（模型选择器左侧）的氛围特效图标（❄️ / 🌧️ / 🌸 / ✨ / 🍁 / 🌙）即可打开设置面板：

| 设置项 | 说明 |
| --- | --- |
| **特效模式** | `自动`（活动期 + 天气联动）或手动指定 `飘雪` / `平安夜` / `圣诞节` / `细雨` / `樱花` / `萤火` / `落叶` / `关闭` |
| **地区天气联动** | 勾选「启用」并输入中/英文城市名点击「应用」，下雨自动切细雨、下雪自动切飘雪，晴/阴回退当季 |
| **粒子密度** | `轻柔` / `适中` / `浓郁` 三档 |
| **装饰物品** | 控制飘雪、平安夜和圣诞节场景中的装饰与道具互动，默认开启 |
| **掉宝光柱** | 控制礼盒落地后的彩色光柱和彩虹稀有度彩蛋，默认开启 |
| **对角美化** | 开关输入框右上 & 左下对角氛围边框装饰 |
| **落叶 / 花瓣大小** | `60% ~ 160%` 滑块实时缩放，支持一键重置 |
| **堆积 / 生长速度** | `不堆积` / `缓慢` / `标准` / `极速测试` 四档 |
| **全局到期日** | 设置 `YYYY-MM-DD`，到期次日起自动模式将静默关闭 |

在飘雪、平安夜或圣诞节模式下，输入「圣诞快乐」「平安夜」或「Ho Ho Ho」即可触发不同的节日演出。

所有偏好均自动保存在浏览器 `localStorage` 中。

---

## 本地开发与测试

```bash
pnpm install
pnpm typecheck   # TypeScript 类型检查
pnpm build       # 构建 lib/index.js（Host ESM）与 lib/client.js（dsh 浏览器模块）
pnpm test        # 运行季节活动期、到期日与天气优先级单元测试
```

### 目录结构

```text
dsh-seasonal-fx/
├── cordis.patch.yml                 # dsh bundle 自动挂载补丁
├── package.json                     # 插件清单（含 dsh.bundle & dsh.client 声明）
├── scripts/build.mjs                # esbuild 打包脚本（自动包装 window.__ModuleLoader__）
├── src/
│   ├── index.ts                     # Host 侧入口与 Schemastery 配置 Schema
│   └── client/
│       ├── index.ts                 # Client 侧 Cordis 插件入口（注册 overlay & right 槽位）
│       ├── season.ts                # 季节活动期、到期日与优先级解析引擎
│       ├── weather.ts               # Open-Meteo 地理编码与实时天气缓存
│       ├── store.ts                 # 客户端偏好持久化与定时刷新
│       ├── effects.ts               # 粒子特效、平台圆角堆积和节日互动引擎
│       ├── sceneProps.ts            # 圣诞树、礼盒和雪人的 Canvas 绘制
│       ├── ComposerCornerDecor.tsx  # 冰封霜边、透明折射滑落雨珠与氛围角饰
│       ├── SeasonalOverlay.tsx      # 输入框局部浮层与事件监听组件
│       ├── SeasonalControl.tsx      # 工具栏快捷控制面板（Portal 到 body）
│       └── styles.ts                # 可逆注入样式表
└── tests/
    └── season.test.mjs              # 单元测试
```

## 开源协议

[MIT](LICENSE)
