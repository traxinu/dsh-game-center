# 怀旧游戏厅 · Retro game room

[![test](https://github.com/traxinu/dsh-game-center/actions/workflows/test.yml/badge.svg)](https://github.com/traxinu/dsh-game-center/actions/workflows/test.yml)

在 DSH 里直接玩经典主机游戏。左侧栏点击 **游戏厅**，可以导入自己的 ROM，也可以打开 **下载 ROM** 获取开源、可自由分发的免费游戏。SFC / SNES 的《霸王的大陆2》可直接使用 `.sfc` / `.smc` 文件。

> 插件不附带任何商业游戏，也不包含 Sony 的 PlayStation BIOS。请只导入你有权使用的 ROM；内置免费内容都在 `catalog.json` 中列出，并附带来源和许可证。

## 安装

需要 DSH `^0.4.0-rc.1`。在另一台 DSH 中打开 **插件 → 添加插件**，输入固定到完整 commit 的 GitHub 地址：

```text
github:traxinu/dsh-game-center#<40位完整commit>
```

也可以把同一个 spec 交给 `plugin_manager` 的 `install_bundle`。安装并启用后，DSH 左侧会出现「游戏厅」入口。仓库自带约 47 MB 的模拟器内核和开源样例资源；如果原来装了旧的本地 `@local/dsh-game-center`，建议先停用，避免同时出现两套入口。

插件自身代码使用根目录的 MIT 许可证；打包的 Nostalgist、模拟器内核、OpenBIOS 和开源样例/目录游戏保留各自许可证，详见 [`assets/licenses/NOTICE.md`](assets/licenses/NOTICE.md)。

## 怎么玩

1. 在左侧栏打开 **游戏厅**。
2. 点击 **导入 ROM**，或把 ROM 文件直接拖进页面；PS1 的 `.cue` 要和它引用的 `.bin` 文件一起选中；带 PlayStation 光盘签名的单个 `.bin` 也可以直接选。也可以点击 **下载 ROM** 从免费游戏库获取开源作品。
3. 在游戏卡片上点击 **开始游戏**。首次进入某个系统时，会从插件自己的本地资源中加载对应的模拟器内核。
4. 点击游戏画面取得键盘焦点，就可以开始操作。游戏、截图和存档都只保存在当前浏览器的 IndexedDB 中。

支持系统与文件后缀：

| 系统 | 内核 | 后缀 |
| --- | --- | --- |
| SFC / SNES | snes9x | `.sfc` `.smc` `.fig` `.swc` |
| FC / NES（红白机） | FCEUmm | `.nes` `.unf` |
| GBA | mGBA | `.gba` |
| GB / GBC | Gambatte | `.gb` `.gbc` `.dmg` |
| MD / Genesis | Genesis Plus GX | `.md` `.gen` `.smd` `.bin` |
| PS1 / PlayStation | PCSX-ReARMed | `.cue` + 引用的 `.bin`；或带 PlayStation 光盘签名的单个 `.bin`；以及 `.chd` `.iso` `.pbp` `.img` |
| N64 / Nintendo 64 | Mupen64Plus-Next | `.z64` `.n64` `.v64` |
| NDS / Nintendo DS | DeSmuME 2015 | `.nds` |
| SMS / Master System | Genesis Plus GX | `.sms` |
| GG / Game Gear | Genesis Plus GX | `.gg` |

说明：

- **FC / NES 从第一版起就支持**，内核是 FCEUmm；它在界面上一直显示为 `FC / NES`。
- `.bin` 既可能是 MD / Genesis ROM，也可能是 PS1 光盘镜像。导入时会检查文件开头的 ISO-9660 / PLAYSTATION 签名：有签名的 `.bin` 按 PS1 处理，并在启动时自动生成 CUE（例如《霸王的大陆》的 PS1 版 `.bin`）；没有签名的 `.bin` 仍按 MD / Genesis 处理。PS1 的 `.cue` + `.bin` 组合仍照常支持，并会改写 cue 里的文件名。
- 如果之前把 PS1 的 `.bin` 导入成了 MD，请删除旧条目后重新导入一次。
- 请先自行解压 zip / 7z 等压缩包。单个游戏上限 512 MB；PS1 光盘镜像通常很大，建议使用压缩后的 `.chd`。
- 文件选择器不再按系统文件类型过滤，所有文件都可以选择；导入时仍会按扩展名识别并给出错误提示。这样 macOS 不会因为把 `.md` 当成 Markdown 而隐藏你的 Mega Drive ROM。
- **PSP 暂不支持**：浏览器里的 PPSSPP 核心是线程版，必须有 `SharedArrayBuffer` 和跨源隔离（COOP/COEP）。当前 DSH 桌面页面 `crossOriginIsolated === false`、`SharedArrayBuffer === undefined`，强行绕过会需要更改整个 DSH 页面的安全策略，所以没有加入。若以后 DSH 页面启用了跨源隔离，才能接入 PSP。
- PS1 使用内置的开源 **OpenBIOS**（MIT）固件，不需要 Sony BIOS；兼容性不如真实 Sony 固件，个别游戏可能无法启动或运行异常。PCSX-ReARMed 本身也支持 HLE BIOS，但同样有兼容性差异。
- N64 / NDS 的浏览器模拟比较吃 CPU，低配设备上可能帧率不足。NDS 的触屏输入没有映射到鼠标；需要触屏的游戏（例如 BlimpChicken 的投瓶）可能只能玩到部分内容。

## 免费 ROM 下载

点击 **下载 ROM** 会打开免费游戏目录。这里只收录开源或可自由再分发的同人作品，并在卡片上显示作者、许可证、来源链接和文件大小。当前包含：

| 游戏 | 系统 | 许可证 | 来源 |
| --- | --- | --- | --- |
| Sblobber 64 | N64 | MIT | https://github.com/vrgl117-games/sblobber64 |
| Blimp Chicken | NDS | CC0-1.0 | https://github.com/My-name-is-TJ/blimp-chicken-ds |
| PS1 DVD Logo Demo | PS1 | BSD-3-Clause | https://github.com/alex-free/ps1-dvd-logo-demo |

- 下载后直接进入本地游戏库；N64 / NDS 条目从项目发布页下载，PS1 演示使用插件内附带的原版文件。
- 下载由 Host 的同一个已登录 DSH 页面发起，Host 只允许请求 `catalog.json` 中列出的 HTTPS 地址，不把 DSH 的 Cookie 转发给上游，也没有通用 URL 下载 / ROM 搜索功能。不会提供商业游戏、付费 ROM 或 Sony BIOS。
- 没有网络时，导入本地 ROM 和游玩已有游戏不受影响；只有在线下载需要网络。
- 目录接口：`GET /dsh-game-center/catalog`；文件代理：`GET /dsh-game-center/catalog/<id>/<index>`。它们和其他插件资源一样需要 DSH 登录。

## 按键

方向键移动，`Z` / `X` 为主按键，`A` / `S` 为辅助按键，`Q` / `W` 为肩键，`Enter` 开始，右侧 `Shift` 选择。页面里的 **按键说明** 会按系统显示具体对应关系：

- SFC / SNES：`Z`=B，`X`=A，`A`=Y，`S`=X，`Q`=L，`W`=R
- FC / NES、GBA、GB / GBC、NDS：`Z`=B，`X`=A（NDS 的触屏未映射）
- MD / Genesis：`A`=A，`Z`=B，`X`=C，`S`=Y，`Q`=X，`W`=Z
- PS1：`X`=×，`Z`=○，`S`=□，`A`=△，`Q`/`W`=L1/R1，`E`/`C`=L2/R2，`Enter`=Start，右 Shift=Select
- N64：方向键=摇杆，`Z`=A，`A`=B，`E`=Z，`Q`/`W`=L/R，`I`/`K`/`J`/`L`=C↑/C↓/C←/C→，`Enter`=Start
- SMS / Game Gear：`Z` / `X` 为两个动作键，`Enter`=Start

在游戏画面外点击按钮不会把方向键送进游戏；回到游戏时请再次点击画面。

## 存档

- **即时存档**：点 **存档与读档**，有 3 个手动存档槽，可以保存、读取和删除。每个槽会保存状态，空间允许时显示截屏缩略图和时间。
- **电池存档**：游戏内置的保存功能（例如 SRAM）会由插件自动写入，不需要额外操作。
- **自动续玩**：返回游戏库、切换到其他 DSH 面板或离开时，会自动保存一份当前进度；以后卡片上会出现 **继续游戏**。游玩过程中每 60 秒也会静默刷新这份自动存档。想忽略它时点 **从头开始**，它会直接用新进度覆盖自动存档，电池存档不会因此被清除；如果新进度启动失败，旧的自动存档会保留。若自动存档写入失败，播放器会显示常驻提示，可用 **存档与读档** 手动保存。
- N64 / NDS 使用内核的新版内存状态接口（旧 RetroArch 存档文件命令对它们无效）。N64 状态约 16 MB、NDS 约 12 MB，比较占 IndexedDB 空间。
- N64 的封面截图在个别时刻会取到空白帧；插件会跳过空白封面并保留系统占位图。这不影响游戏和存档。
- 返回游戏库时会等待进度保存，通常不到 1 秒。浏览器会限制最小化或被遮挡页面的计时器；如果 DSH 窗口处于后台，保存可能明显变慢。
- **全屏**：点击 **全屏**；按 `Esc` 或再点按钮退出。切到别的标签页或窗口时，游戏会自动暂停，回到页面时自动继续（你手动暂停的除外）。macOS 进入/退出全屏会短暂把页面标记为隐藏，插件现在也会自动恢复，不会再停在「已暂停」。

## 数据存在哪里

ROM、游戏截图、即时存档和电池存档都保存在当前浏览器的 IndexedDB 中，键名是 `dsh-game-center`。插件不会上传这些数据。Host 只提供插件自带的模拟器内核、示例文件和上述白名单 ROM 下载代理。

清除这个站点的浏览器数据、更换浏览器或使用无痕窗口后，游戏库不会跟着过去；浏览器清理存储空间时也可能移除这些数据。**删除** 游戏会同时移除其 ROM、所有存档和截图，且无法恢复。

兼容性提示：

- 仅提供键盘操作；没有手柄设置界面、金手指、加速、倒带或画质着色器。
- PS1 依赖 OpenBIOS 的兼容性，部分游戏可能仍需用户合法拥有的 Sony BIOS 才能正常运行；本插件不提供 Sony BIOS。
- 这是一个运行在 DSH Web 页面里的浏览器内模拟器，大型 ROM、不同内核的兼容性与性能取决于当前设备。

## 授权

本仓库中由插件自身编写的界面、存储和宿主代码采用根目录 [`LICENSE`](LICENSE) 的 MIT 许可证。下面的第三方组件保留各自许可证。

插件把 [Nostalgist.js](https://github.com/arianrhodsandlot/nostalgist)（MIT）打包进 `client.js`。`assets/cores` 包含来自 [retroarch-emscripten-build](https://github.com/arianrhodsandlot/retroarch-emscripten-build/tree/v1.22.2/retroarch)（v1.22.2）的 snes9x、FCEUmm、mGBA、Gambatte、Genesis Plus GX、PCSX-ReARMed，以及来自 EmulatorJS 4.2.3 的 Mupen64Plus-Next / DeSmuME 内核（为 Nostalgist 做了少量导出适配）。OpenBIOS 为 MIT 许可。完整清单、来源和许可证文本在 `assets/licenses/NOTICE.md`；免费目录的来源和许可证另见 `catalog.json` 及 `assets/licenses/catalog/`。

---

English summary: open **Game room** from the DSH sidebar, import your own SFC / SNES, FC / NES, GBA, GB / GBC, MD / Genesis, PS1, N64, NDS, SMS, or Game Gear ROM, or use **Download ROMs** for the small curated list of freely licensed homebrew (Sblobber 64, Blimp Chicken, PS1 DVD Logo Demo). SFC games such as *Romance of the Three Kingdoms II* use `.sfc` / `.smc`; PS1 `.cue` and its `.bin` files can be selected together, or a single `.bin` with a PlayStation CD signature is detected as PS1 and gets a generated cue. Games run locally in the browser with three manual save slots, battery saves, auto-resume, cover screenshots, keyboard controls and fullscreen. ROMs and saves stay in this browser's IndexedDB; nothing is uploaded. PSP is not supported because PPSSPP needs threading and DSH's current page has no SharedArrayBuffer / cross-origin isolation. No commercial games or proprietary BIOS files are bundled, and only ROMs you may use should be imported. `assets/licenses/NOTICE.md` lists every bundled third-party component and its license.
