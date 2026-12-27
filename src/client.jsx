import { Nostalgist } from 'nostalgist'
import {
  CONTROLS,
  MAX_ROM_BYTES,
  SAMPLE_GAME,
  SYSTEM_LIST,
  SYSTEMS,
  detectPlayStationImage,
  detectSystem,
  extensionOf,
  systemOf,
} from './game-data.js'
import * as storage from './storage.js'

const PACKAGE_NAME = '@traxinu/dsh-game-center'
const NS = 'dshGameCenter'
const PANEL_ID = `${PACKAGE_NAME}:arcade`
const ASSET_BASE = '/dsh-game-center/assets/'
const CATALOG_BASE = '/dsh-game-center/catalog'
const SAVE_SLOTS = [1, 2, 3]

const zh = {
  panel: '游戏厅',
  title: '怀旧游戏厅',
  subtitle: '把自备的经典主机 ROM 放进 DSH，在本地浏览器里直接游玩。',
  privacy: 'ROM、截图和存档只保存在此浏览器的本地存储中，不会上传。',
  importButton: '导入 ROM',
  importBusy: '正在导入…',
  importingStatus: '正在导入 {done}/{total}：{name}',
  sampleButton: '试玩示例',
  sampleBusy: '正在准备示例…',
  sampleFailed: '无法载入示例游戏：{message}',
  importDoneOne: '已导入《{name}》。',
  importDoneMany: '已导入 {count} 个游戏。',
  importDoneWithSkips: '已导入 {count} 个游戏，跳过 {skipped} 个文件。',
  importFailedHeading: '有文件未能导入',
  dismiss: '关闭',
  catalogButton: '下载 ROM',
  catalogTitle: '免费 ROM 下载',
  catalogIntro: '这里只收录可自由分发的开源 / 同人游戏。下载后会放进本机游戏库，不会上传。',
  catalogLoading: '正在读取 ROM 目录…',
  catalogUnavailable: '无法读取 ROM 目录：{message}',
  catalogRetry: '重试',
  catalogBy: '作者：{author}',
  catalogFiles: '{count} 个文件 · {size}',
  catalogDownload: '下载并导入',
  catalogDownloading: '下载中…',
  catalogDownloadNamed: '下载并导入：{title}',
  catalogDownloadError: '下载《{title}》失败：{message}',
  catalogSource: '项目页面',
  catalogLicenseLink: '许可证',
  catalogNoCommercial: '这里不提供商业游戏下载；你仍可用「导入 ROM」添加自己合法拥有的文件。',
  errUnsupported: '《{name}》的格式不受支持。',
  errEmpty: '《{name}》是空文件，未导入。',
  errTooLarge: '《{name}》超过 512 MB，未导入。',
  errDuplicate: '《{name}》已在游戏库中，已跳过。',
  errRead: '无法读取《{name}》：{message}',
  errSave: '无法保存《{name}》：{message}',
  errCueFormat: '无法识别《{name}》的 cue 格式，未导入。请使用带标准 FILE 指令的 .cue 文件。',
  errCueMissing: '《{name}》缺少它引用的光盘文件 {file}。请把 .cue 和 .bin 一起选中再导入。',
  emptyTitle: '游戏库还是空的',
  emptyBody: '选择 SFC《霸王的大陆2》的 .sfc / .smc 文件，或其他受支持的 ROM；也可以直接把文件拖进游戏厅页面。',
  emptyHint: '请先解压 zip / 7z；PS1 的 .cue 和它引用的 .bin 请一起选中。单个游戏上限 512 MB。',
  supportedLabel: '支持的系统',
  dropTitle: '松开鼠标导入 ROM',
  dropBody: '支持 .sfc .smc .nes .gba .gb .gbc .md .z64 .n64 .v64 .nds .sms .gg .cue .bin 等',
  libraryHeading: '我的游戏',
  libraryCount: '共 {count} 款',
  startGame: '开始游戏',
  continueGame: '继续游戏',
  startFresh: '从头开始',
  startNamed: '开始游戏：{name}',
  continueNamed: '继续游戏：{name}',
  startFreshNamed: '从头开始：{name}（不读取自动存档）',
  startFreshHint: '不读取自动续玩存档，但保留电池存档。',
  resumeReady: '可继续上次进度',
  lastPlayed: '上次游玩：{time}',
  neverPlayed: '尚未游玩',
  timeNow: '刚刚',
  timeMinutes: '{n} 分钟前',
  timeHours: '{n} 小时前',
  timeDays: '{n} 天前',
  deleteNamed: '删除《{name}》',
  deleteTitle: '删除《{name}》？',
  deleteBody: 'ROM、即时存档、电池存档和游戏截图都会从此浏览器中移除，无法恢复。',
  deleteBusy: '正在删除…',
  confirmDelete: '删除',
  deleteDone: '已删除《{name}》及其本地存档。',
  deleteFailed: '删除失败：{message}',
  cancel: '取消',
  close: '关闭',
  sampleBadge: '开源示例',
  libraryLoading: '正在打开游戏库…',
  libraryErrorTitle: '无法打开本地游戏库',
  libraryErrorBody: '读取 IndexedDB 失败：{message}',
  retry: '重试',
  footerSample: '开源示例：Baby Beatdown（GPL-3.0）· PS1 DVD Logo Demo（BSD-3-Clause）',
  footerCores: '内核：snes9x · FCEUmm · mGBA · Gambatte · Genesis Plus GX · PCSX-ReARMed · Mupen64Plus-Next · DeSmuME',
  playerLoading: '正在载入游戏…',
  playerPreparing: '正在准备 {system} 内核。首次打开某个系统需要多等一会儿。',
  playerErrorTitle: '游戏没有启动',
  playerErrorBody: '无法载入模拟器：{message}',
  playerErrorRomMissing: '找不到这个游戏的 ROM 数据，可能已被浏览器清理。请返回游戏库，删除后重新导入。',
  biosFetchFailed: '读取内置 PS1 固件失败：{message}',
  backToLibrary: '返回游戏库',
  leaving: '正在保存…',
  pausedStatus: '已暂停',
  runningStatus: '运行中',
  pause: '暂停',
  resume: '继续',
  savesButton: '存档与读档',
  restart: '重启',
  fullscreen: '全屏',
  exitFullscreen: '退出全屏',
  mute: '静音',
  unmute: '取消静音',
  focusHint: '点击画面获取键盘焦点',
  keyboardReady: '键盘控制已启用',
  resumedProgress: '已从自动续玩存档恢复。',
  keyboardHelp: '按键说明',
  autoSaveNote: '电池存档会自动写入；离开前会在本机保存自动续玩进度。每 60 秒也会自动留一个续玩存档。',
  autoSaveFailed: '自动存档没有写入成功。请用「存档与读档」手动保存，并检查浏览器存储空间。',
  canvasLabel: '《{name}》的游戏画面',
  savesTitle: '存档与读档',
  savesHint: '即时存档会记录此刻的游戏进度；电池存档由游戏自身的存档功能自动写入。',
  savesLoading: '正在读取存档…',
  savesError: '读取存档失败：{message}',
  savesEmpty: '还没有即时存档。',
  slot: '存档 {n}',
  emptySlot: '空存档',
  saveToSlot: '保存到此槽',
  readSlot: '读取',
  saveToSlotNamed: '保存到存档 {n}：{name}',
  readSlotNamed: '读取存档 {n}：{name}',
  savingSlot: '保存中…',
  readingSlot: '读取中…',
  savedSlot: '已保存到存档 {n}。',
  loadedSlot: '已读取存档 {n}。',
  saveFailed: '保存失败：{message}',
  loadFailed: '读取失败：{message}',
  slotSavedAt: '保存于 {time}',
  saveStateNoThumb: '暂无缩略图',
  deleteSlot: '删除存档 {n}',
  deleteSlotQuestion: '删除这个存档？',
  deleteSlotDone: '已删除存档 {n}。',
  deleteSlotFailed: '删除存档失败：{message}',
  resetTitle: '重启游戏？',
  resetBody: '当前未保存的进度会丢失；电池存档和即时存档不受影响。',
  confirmReset: '重启游戏',
  resetting: '正在重启…',
  resetDone: '游戏已重启。',
  resetFailed: '重启失败：{message}',
  fullscreenUnsupported: '当前浏览器不支持全屏。',
  fullscreenFailed: '无法切换全屏：{message}',
  controlDpad: '移动',
  controlB: 'B',
  controlA: 'A',
  controlY: 'Y',
  controlX: 'X',
  controlL: 'L',
  controlR: 'R',
  controlStart: '开始',
  controlSelect: '选择',
  controlMdA: 'A',
  controlMdB: 'B',
  controlMdC: 'C',
  controlMdX: 'X',
  controlMdY: 'Y',
  controlMdZ: 'Z',
  controlCross: '×（Cross）',
  controlCircle: '○（Circle）',
  controlSquare: '□（Square）',
  controlTriangle: '△（Triangle）',
  controlL1: 'L1',
  controlR1: 'R1',
  controlL2: 'L2',
  controlR2: 'R2',
  controlStick: '左摇杆',
  controlN64A: 'A',
  controlN64B: 'B',
  controlN64Z: 'Z',
  controlCUp: 'C ↑',
  controlCDown: 'C ↓',
  controlCLeft: 'C ←',
  controlCRight: 'C →',
  controlButton1: '按键 1',
  controlButton2: '按键 2',
}

const en = {
  panel: 'Game room',
  title: 'Retro game room',
  subtitle: 'Bring your own classic console ROMs into DSH and play them locally in the browser.',
  privacy: 'ROMs, screenshots and saves stay in this browser’s local storage. Nothing is uploaded.',
  importButton: 'Import ROM',
  importBusy: 'Importing…',
  importingStatus: 'Importing {done}/{total}: {name}',
  sampleButton: 'Try the sample',
  sampleBusy: 'Preparing the sample…',
  sampleFailed: 'Could not load the sample game: {message}',
  importDoneOne: 'Imported {name}.',
  importDoneMany: 'Imported {count} games.',
  importDoneWithSkips: 'Imported {count} games and skipped {skipped} files.',
  importFailedHeading: 'Some files could not be imported',
  dismiss: 'Dismiss',
  catalogButton: 'Download ROMs',
  catalogTitle: 'Free ROM downloads',
  catalogIntro: 'Only open-source and freely redistributable games are listed. Downloads go into your local library and are not uploaded.',
  catalogLoading: 'Loading the ROM catalog…',
  catalogUnavailable: 'Could not load the ROM catalog: {message}',
  catalogRetry: 'Retry',
  catalogBy: 'By {author}',
  catalogFiles: '{count} file(s) · {size}',
  catalogDownload: 'Download & import',
  catalogDownloading: 'Downloading…',
  catalogDownloadNamed: 'Download and import: {title}',
  catalogDownloadError: 'Could not download {title}: {message}',
  catalogSource: 'Project page',
  catalogLicenseLink: 'License',
  catalogNoCommercial: 'No commercial games are offered here. Use Import ROM for files you may use yourself.',
  errUnsupported: '{name} is not a supported ROM format.',
  errEmpty: '{name} is empty and was not imported.',
  errTooLarge: '{name} is larger than 512 MB and was not imported.',
  errDuplicate: '{name} is already in the library and was skipped.',
  errRead: 'Could not read {name}: {message}',
  errSave: 'Could not save {name}: {message}',
  errCueFormat: 'Could not read the cue sheet in {name}; use a .cue file with standard FILE entries.',
  errCueMissing: '{name} is missing the disc file it references ({file}). Select the .cue and .bin together and import again.',
  emptyTitle: 'Your game library is empty',
  emptyBody: 'Choose the .sfc / .smc file for a Super Famicom game such as Romance of the Three Kingdoms II, or any other supported ROM. You can also drag files into the game room page.',
  emptyHint: 'Unpack zip / 7z archives first; select a PS1 .cue together with its .bin files. One game may be up to 512 MB.',
  supportedLabel: 'Supported systems',
  dropTitle: 'Release to import ROMs',
  dropBody: 'Supports .sfc .smc .nes .gba .gb .gbc .md .z64 .n64 .v64 .nds .sms .gg .cue .bin and more',
  libraryHeading: 'My games',
  libraryCount: '{count} games',
  startGame: 'Start game',
  continueGame: 'Continue',
  startFresh: 'Start fresh',
  startNamed: 'Start game: {name}',
  continueNamed: 'Continue: {name}',
  startFreshNamed: 'Start fresh: {name} (ignore auto-save)',
  startFreshHint: 'Ignore the auto-resume state but keep the battery save.',
  resumeReady: 'Auto-resume is available',
  lastPlayed: 'Last played {time}',
  neverPlayed: 'Not played yet',
  timeNow: 'just now',
  timeMinutes: '{n} min ago',
  timeHours: '{n} h ago',
  timeDays: '{n} d ago',
  deleteNamed: 'Delete {name}',
  deleteTitle: 'Delete {name}?',
  deleteBody: 'The ROM, manual save states, battery save and cover will be removed from this browser. This cannot be undone.',
  deleteBusy: 'Deleting…',
  confirmDelete: 'Delete',
  deleteDone: 'Deleted {name} and its local saves.',
  deleteFailed: 'Delete failed: {message}',
  cancel: 'Cancel',
  close: 'Close',
  sampleBadge: 'Open-source sample',
  libraryLoading: 'Opening your game library…',
  libraryErrorTitle: 'Could not open the local game library',
  libraryErrorBody: 'Reading IndexedDB failed: {message}',
  retry: 'Retry',
  footerSample: 'Open-source samples: Baby Beatdown (GPL-3.0) · PS1 DVD Logo Demo (BSD-3-Clause)',
  footerCores: 'Cores: snes9x · FCEUmm · mGBA · Gambatte · Genesis Plus GX · PCSX-ReARMed · Mupen64Plus-Next · DeSmuME',
  playerLoading: 'Loading the game…',
  playerPreparing: 'Preparing the {system} core. The first launch of a system takes a little longer.',
  playerErrorTitle: 'The game did not start',
  playerErrorBody: 'Could not load the emulator: {message}',
  playerErrorRomMissing: 'The ROM data for this game is missing; the browser may have cleared it. Return to the library, delete the entry and import the ROM again.',
  biosFetchFailed: 'Could not load the built-in PS1 firmware: {message}',
  backToLibrary: 'Back to library',
  leaving: 'Saving…',
  pausedStatus: 'Paused',
  runningStatus: 'Running',
  pause: 'Pause',
  resume: 'Resume',
  savesButton: 'Saves',
  restart: 'Restart',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  mute: 'Mute',
  unmute: 'Unmute',
  focusHint: 'Click the game picture to give it keyboard focus',
  keyboardReady: 'Keyboard control is on',
  resumedProgress: 'Resumed from the auto-save.',
  keyboardHelp: 'Keyboard controls',
  autoSaveNote: 'Battery saves are written automatically. An auto-resume state is saved locally when you leave and every 60 seconds.',
  autoSaveFailed: 'An automatic save could not be written. Use Saves to save manually and check the browser’s storage.',
  canvasLabel: 'Game screen for {name}',
  savesTitle: 'Save states',
  savesHint: 'Manual save states capture this exact moment. Battery saves are written automatically by the game.',
  savesLoading: 'Reading save states…',
  savesError: 'Could not read save states: {message}',
  savesEmpty: 'No manual save states yet.',
  slot: 'Slot {n}',
  emptySlot: 'Empty slot',
  saveToSlot: 'Save here',
  readSlot: 'Load',
  saveToSlotNamed: 'Save to slot {n}: {name}',
  readSlotNamed: 'Load slot {n}: {name}',
  savingSlot: 'Saving…',
  readingSlot: 'Loading…',
  savedSlot: 'Saved to slot {n}.',
  loadedSlot: 'Loaded slot {n}.',
  saveFailed: 'Save failed: {message}',
  loadFailed: 'Load failed: {message}',
  slotSavedAt: 'Saved at {time}',
  saveStateNoThumb: 'No thumbnail',
  deleteSlot: 'Delete save slot {n}',
  deleteSlotQuestion: 'Delete this save?',
  deleteSlotDone: 'Deleted save slot {n}.',
  deleteSlotFailed: 'Could not delete the save: {message}',
  resetTitle: 'Restart the game?',
  resetBody: 'Unsaved progress will be lost. Battery saves and manual save states are not affected.',
  confirmReset: 'Restart game',
  resetting: 'Restarting…',
  resetDone: 'The game restarted.',
  resetFailed: 'Restart failed: {message}',
  fullscreenUnsupported: 'This browser does not support fullscreen.',
  fullscreenFailed: 'Could not switch fullscreen: {message}',
  controlDpad: 'D-pad',
  controlB: 'B',
  controlA: 'A',
  controlY: 'Y',
  controlX: 'X',
  controlL: 'L',
  controlR: 'R',
  controlStart: 'Start',
  controlSelect: 'Select',
  controlMdA: 'A',
  controlMdB: 'B',
  controlMdC: 'C',
  controlMdX: 'X',
  controlMdY: 'Y',
  controlMdZ: 'Z',
  controlCross: '× Cross',
  controlCircle: '○ Circle',
  controlSquare: '□ Square',
  controlTriangle: '△ Triangle',
  controlL1: 'L1',
  controlR1: 'R1',
  controlL2: 'L2',
  controlR2: 'R2',
  controlStick: 'Left stick',
  controlN64A: 'A',
  controlN64B: 'B',
  controlN64Z: 'Z',
  controlCUp: 'C up',
  controlCDown: 'C down',
  controlCLeft: 'C left',
  controlCRight: 'C right',
  controlButton1: 'Button 1',
  controlButton2: 'Button 2',
}

window.__ModuleLoader__.load({
  id: PACKAGE_NAME,
  factory(require) {
    return createClient(require('react'))
  },
})

function createClient(React) {
  const { useCallback, useEffect, useRef, useState } = React
  const h = React.createElement
  const Fragment = React.Fragment

  function errorMessage(error) {
    if (error && typeof error === 'object' && 'message' in error) return String(error.message)
    return String(error)
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes)) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  function relativeTime(timestamp, t) {
    const elapsed = Math.max(0, Date.now() - timestamp)
    if (elapsed < 60 * 1000) return t('timeNow')
    if (elapsed < 60 * 60 * 1000) return t('timeMinutes', { n: Math.max(1, Math.floor(elapsed / 60000)) })
    if (elapsed < 24 * 60 * 60 * 1000) return t('timeHours', { n: Math.floor(elapsed / 3600000) })
    if (elapsed < 7 * 24 * 60 * 60 * 1000) return t('timeDays', { n: Math.floor(elapsed / 86400000) })
    return new Date(timestamp).toLocaleDateString()
  }

  function formatTimestamp(timestamp) {
    try {
      return new Date(timestamp).toLocaleString(undefined, {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    } catch {
      return new Date(timestamp).toLocaleString()
    }
  }

  function displayNameOf(fileName) {
    const base = fileName.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim()
    return (base || fileName).slice(0, 120)
  }

  // The browser keeps the original fileName for display. Inside the
  // emulator, a short ASCII name avoids surprises in Emscripten paths while
  // remaining deterministic for save-state paths across launches.
  function emulatorRomFileName(game) {
    const extension = extensionOf(game.fileName) || 'bin'
    const ascii = game.fileName
      .replace(/\.[^.]+$/, '')
      .replace(/[^A-Za-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'game'
    const suffix = String(game.id).replace(/[^A-Za-z0-9]/g, '').slice(-6) || 'local'
    return `${ascii}-${suffix}.${extension}`
  }

  function fileBasename(name) {
    return String(name).split(/[\\/]/).pop() || String(name)
  }

  function cueFileNames(text) {
    const names = []
    const seen = new Set()
    const pattern = /^\s*FILE\s+(?:"([^"]+)"|(\S+))\s+\S+/gm
    let match
    while ((match = pattern.exec(text)) !== null) {
      const name = fileBasename((match[1] ?? match[2] ?? '').trim())
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase())
        names.push(name)
      }
    }
    return names
  }

  function rewriteCueReferences(text, mapping) {
    return text.replace(
      /^(\s*FILE\s+)(?:"([^"]+)"|(\S+))([^\r\n]*)$/gm,
      (line, prefix, quoted, bare, suffix) => {
        const original = fileBasename((quoted ?? bare ?? '').trim())
        const replacement = mapping.get(original.toLowerCase())
        return replacement ? `${prefix}"${replacement}"${suffix}` : line
      },
    )
  }

  async function blobToDataUrl(blob) {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
      reader.onerror = () => reject(reader.error || new Error('Could not read a blob'))
      reader.readAsDataURL(blob)
    })
  }

  // Some newer libretro builds (N64 / DS) use EmulatorJS's in-memory state
  // helpers instead of RetroArch's old save-file commands. Their screenshots
  // also land at /screenshot.png rather than in the userdata directory.
  function emscriptenModuleOf(emu) {
    try { return emu.getEmscriptenModule() } catch { return null }
  }

  function hasModernStateApi(emu) {
    const Module = emscriptenModuleOf(emu)
    return Boolean(
      Module && typeof Module.cwrap === 'function'
      && typeof Module._save_state_info === 'function'
      && typeof Module._load_state === 'function',
    )
  }

  async function screenshotHasContent(blob) {
    if (typeof createImageBitmap !== 'function') return true
    let bitmap
    try {
      bitmap = await createImageBitmap(blob)
      const width = Math.max(1, Math.min(160, bitmap.width))
      const height = Math.max(1, Math.round(width * bitmap.height / Math.max(1, bitmap.width)))
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) return true
      context.drawImage(bitmap, 0, 0, width, height)
      const data = context.getImageData(0, 0, width, height).data
      let lit = 0
      for (let i = 0; i < data.length; i += 16) {
        if (data[i] + data[i + 1] + data[i + 2] > 24) lit += 1
      }
      return lit > 4
    } catch {
      return true
    } finally {
      if (bitmap && typeof bitmap.close === 'function') bitmap.close()
    }
  }

  async function captureModernScreenshot(emu) {
    const Module = emscriptenModuleOf(emu)
    const fs = emu.getEmscriptenFS()
    try { fs.unlink('/screenshot.png') } catch { /* no previous shot */ }
    Module.cwrap('cmd_take_screenshot', '', [])()
    for (let i = 0; i < 60; i += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 50))
      let stat
      try { stat = fs.stat('/screenshot.png') } catch { continue }
      if (stat && stat.size > 0) {
        const bytes = fs.readFile('/screenshot.png')
        try { fs.unlink('/screenshot.png') } catch { /* ignore */ }
        return new Blob([bytes], { type: 'image/png' })
      }
    }
    throw new Error('The emulator did not produce a screenshot')
  }

  async function captureEmulatorScreenshot(emu) {
    if (hasModernStateApi(emu)) return await captureModernScreenshot(emu)
    return await emu.screenshot()
  }

  async function captureEmulatorState(emu) {
    if (!hasModernStateApi(emu)) return await emu.saveState()
    const Module = emscriptenModuleOf(emu)
    const info = Module.cwrap('save_state_info', 'string', [])()
    const [sizeText, pointerText, ok] = String(info).split('|')
    if (ok !== '1') throw new Error(info || 'The emulator refused to save its state')
    const size = Number(sizeText)
    const pointer = Number(pointerText)
    if (!Number.isFinite(size) || !Number.isFinite(pointer) || size <= 0) {
      throw new Error(`Unexpected save-state response: ${info}`)
    }
    const state = new Blob([Module.HEAPU8.slice(pointer, pointer + size)])
    let thumbnail = null
    try { thumbnail = await captureModernScreenshot(emu) } catch (error) {
      console.warn('[dsh-game-center] Could not capture a state thumbnail', error)
    }
    if (thumbnail && !(await screenshotHasContent(thumbnail))) thumbnail = null
    return { state, thumbnail }
  }

  async function restoreEmulatorState(emu, data) {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
    if (!hasModernStateApi(emu)) return await emu.loadState(new Blob([bytes]))
    const Module = emscriptenModuleOf(emu)
    const fs = emu.getEmscriptenFS()
    try { fs.unlink('/game.state') } catch { /* no leftover */ }
    fs.writeFile('/game.state', bytes)
    try {
      Module.cwrap('load_state', 'number', ['string', 'number'])('game.state', 0)
    } finally {
      window.setTimeout(() => {
        try { fs.unlink('/game.state') } catch { /* already gone */ }
      }, 5000)
    }
  }

  const GAME_KEY_CODES = new Set([
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'KeyZ', 'KeyX', 'KeyA', 'KeyS', 'KeyQ', 'KeyW',
    'KeyE', 'KeyC', 'KeyI', 'KeyJ', 'KeyK', 'KeyL',
    'Enter', 'ShiftRight',
  ])

  function Icon({ name, size = 16 }) {
    const common = {
      width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round',
      strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false',
    }
    if (name === 'plus') {
      return <svg {...common}><path d="M8 3.2v9.6M3.2 8h9.6" /></svg>
    }
    if (name === 'download') {
      return (
        <svg {...common}>
          <path d="M8 2.8v6.6M5.6 7.3L8 9.7l2.4-2.4M3.1 12.7h9.8" />
        </svg>
      )
    }
    if (name === 'play') {
      return <svg {...common}><path d="M5 3.4l7 4.6-7 4.6z" fill="currentColor" stroke="none" /></svg>
    }
    if (name === 'lock') {
      return (
        <svg {...common}>
          <rect x="3.2" y="7" width="9.6" height="6.5" rx="1.5" />
          <path d="M5.4 7V5.3a2.6 2.6 0 015.2 0V7" />
        </svg>
      )
    }
    if (name === 'trash') {
      return (
        <svg {...common}>
          <path d="M3.2 4.4h9.6M6.2 4.4V3h3.6v1.4M4.7 4.4l.5 8.2h5.6l.5-8.2M6.7 6.8v3.4M9.3 6.8v3.4" />
        </svg>
      )
    }
    if (name === 'x') {
      return <svg {...common}><path d="M4 4l8 8M12 4l-8 8" /></svg>
    }
    if (name === 'back') {
      return <svg {...common}><path d="M9.6 3.4L5 8l4.6 4.6M5.3 8h7.2" /></svg>
    }
    if (name === 'clock') {
      return <svg {...common}><circle cx="8" cy="8" r="5.3" /><path d="M8 5v3.2l2.1 1.3" /></svg>
    }
    if (name === 'save') {
      return (
        <svg {...common}>
          <path d="M3.4 3.3h7l2.2 2.2v7.2h-9.2z" />
          <path d="M5.4 3.3v3.1h4.3V3.3M5.2 10.7h5.6" />
        </svg>
      )
    }
    if (name === 'pause') {
      return <svg {...common}><path d="M6 3.6v8.8M10 3.6v8.8" strokeWidth="2" /></svg>
    }
    if (name === 'sound') {
      return (
        <svg {...common}>
          <path d="M3.2 6.2h2.2l3-2.4v8.4l-3-2.4H3.2z" />
          <path d="M10.6 5.7a3.4 3.4 0 010 4.6M12.2 4a5.7 5.7 0 010 8" />
        </svg>
      )
    }
    if (name === 'refresh') {
      return (
        <svg {...common}>
          <path d="M12.8 7.8A4.8 4.8 0 113.8 6" />
          <path d="M3.8 2.9v3.3h3.3" />
        </svg>
      )
    }
    return null
  }

  function ArcadePanelIcon({ size = 18, active }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        data-dgc-sidebar-icon="true"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M10.1 10.8H25.9C29.5 10.8 32 13.1 32.8 16.9L34.3 23.8C34.9 26.6 32.9 28.8 30.4 28.8C28.6 28.8 27.4 27.9 26.2 26.5L24.1 24H11.9L9.8 26.5C8.6 27.9 7.4 28.8 5.6 28.8C3.1 28.8 1.1 26.6 1.7 23.8L3.2 16.9C4 13.1 6.5 10.8 10.1 10.8Z"
          stroke="currentColor"
          strokeWidth={active ? 2.3 : 2}
          strokeLinejoin="round"
        />
        <path d="M8.2 19.3H14M11.1 16.4V22.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="24.5" cy="17.8" r="1.55" fill="currentColor" />
        <circle cx="28.2" cy="21.1" r="1.55" fill="currentColor" />
      </svg>
    )
  }

  function Spinner({ small = false }) {
    return <span className={`dgc-spinner${small ? ' dgc-spinner-small' : ''}`} aria-hidden="true" />
  }

  function Toast({ notice, onClose, t }) {
    const isError = notice.kind === 'error'
    return (
      <div
        className={`dgc-toast${isError ? ' dgc-toast-error' : ''}`}
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
      >
        <span className="dgc-toast-text">{notice.text}</span>
        <button
          type="button"
          className="dgc-icon-btn dgc-toast-close"
          aria-label={t('dismiss')}
          onClick={onClose}
        >
          <Icon name="x" size={14} />
        </button>
      </div>
    )
  }

  function useModalFocus(open, dialogRef, onClose, restoreFocus = true) {
    const onCloseRef = useRef(onClose)
    onCloseRef.current = onClose
    useEffect(() => {
      if (!open) return undefined
      const previous = document.activeElement
      const node = dialogRef.current
      let frame = 0
      if (node) {
        frame = window.requestAnimationFrame(() => {
          try { node.focus({ preventScroll: true }) } catch { try { node.focus() } catch { /* ignore */ } }
        })
      }
      function onKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onCloseRef.current?.()
          return
        }
        if (event.key !== 'Tab' || !node) return
        const focusable = Array.from(node.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )).filter((element) => element.getClientRects().length > 0)
        if (focusable.length === 0) {
          event.preventDefault()
          node.focus()
          return
        }
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement
        if (event.shiftKey) {
          if (active === first || active === node || !node.contains(active)) {
            event.preventDefault()
            last.focus()
          }
        } else if (active === last || active === node || !node.contains(active)) {
          event.preventDefault()
          first.focus()
        }
      }
      document.addEventListener('keydown', onKeyDown, true)
      return () => {
        window.cancelAnimationFrame(frame)
        document.removeEventListener('keydown', onKeyDown, true)
        if (restoreFocus && previous && typeof previous.focus === 'function') {
          try { previous.focus({ preventScroll: true }) } catch { /* ignore */ }
        }
      }
    }, [open, dialogRef, restoreFocus])
  }

  function ConfirmDialog({
    t, title, body, confirmLabel, busyLabel, onCancel, onConfirm,
    busy = false, danger = false, testId = 'confirm',
  }) {
    const dialogRef = useRef(null)
    useModalFocus(true, dialogRef, () => {
      if (!busy) onCancel()
    })
    return (
      <div className="dgc-modal-layer">
        <div
          ref={dialogRef}
          className="dgc-dialog dgc-dialog-small"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dgc-confirm-title"
          tabIndex={-1}
          data-dgc-modal={testId}
        >
          <div className="dgc-dialog-head">
            <h2 id="dgc-confirm-title" className="dgc-dialog-title">{title}</h2>
          </div>
          <p className="dgc-dialog-copy">{body}</p>
          <div className="dgc-dialog-actions">
            <button type="button" className="dgc-btn" onClick={onCancel} disabled={busy}>
              {t('cancel')}
            </button>
            <button
              type="button"
              className={`dgc-btn${danger ? ' dgc-btn-danger' : ''}`}
              onClick={onConfirm}
              disabled={busy}
              data-dgc-confirm={testId}
            >
              {busy ? (busyLabel || confirmLabel) : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    )
  }

  function CatalogDialog({ t, catalog, loading, error, busyId, onClose, onRetry, onDownload }) {
    const dialogRef = useRef(null)
    useModalFocus(true, dialogRef, onClose)
    const entries = catalog && Array.isArray(catalog.entries) ? catalog.entries : []
    const busy = Boolean(busyId)
    return (
      <div className="dgc-modal-layer">
        <div
          ref={dialogRef}
          className="dgc-dialog dgc-dialog-catalog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dgc-catalog-title"
          aria-busy={loading ? 'true' : undefined}
          tabIndex={-1}
          data-dgc-modal="catalog"
        >
          <div className="dgc-dialog-head">
            <h2 id="dgc-catalog-title" className="dgc-dialog-title">{t('catalogTitle')}</h2>
            <button
              type="button"
              className="dgc-icon-btn"
              aria-label={t('close')}
              onClick={onClose}
              disabled={busy}
            >
              <Icon name="x" size={14} />
            </button>
          </div>
          <p className="dgc-dialog-copy">{t('catalogIntro')}</p>

          {loading ? (
            <div className="dgc-state" role="status" aria-live="polite">
              <Spinner />
              <p className="dgc-state-copy">{t('catalogLoading')}</p>
            </div>
          ) : null}

          {!loading && error ? (
            <div className="dgc-state dgc-state-error" role="alert">
              <p className="dgc-state-copy">{t('catalogUnavailable', { message: error })}</p>
              <button type="button" className="dgc-btn" onClick={onRetry} disabled={busy}>
                <Icon name="refresh" size={14} /> {t('catalogRetry')}
              </button>
            </div>
          ) : null}

          {!loading && !error && entries.length > 0 ? (
            <div className="dgc-catalog-list">
              {entries.map((entry) => {
                const system = SYSTEMS[entry.system]
                const files = Array.isArray(entry.files) ? entry.files : []
                const size = files.reduce((sum, file) => sum + Number(file.size || 0), 0)
                const thisBusy = busyId === entry.id
                return (
                  <article className="dgc-catalog-item" key={entry.id} data-dgc-catalog-id={entry.id}>
                    <div className="dgc-catalog-item-head">
                      <h3 className="dgc-catalog-item-title">{entry.title}</h3>
                      <span className="dgc-chip">{system ? system.label : entry.system}</span>
                    </div>
                    <p className="dgc-catalog-desc">{entry.description}</p>
                    <p className="dgc-catalog-meta">
                      <span>{t('catalogBy', { author: entry.author })}</span>
                      <span>{entry.license}</span>
                      <span>{t('catalogFiles', { count: files.length, size: formatBytes(size) })}</span>
                    </p>
                    <div className="dgc-catalog-links">
                      {entry.sourceUrl ? (
                        <a href={entry.sourceUrl} target="_blank" rel="noreferrer noopener">{t('catalogSource')}</a>
                      ) : null}
                      {entry.licenseUrl ? (
                        <a href={entry.licenseUrl} target="_blank" rel="noreferrer noopener">{t('catalogLicenseLink')}</a>
                      ) : null}
                    </div>
                    <div className="dgc-catalog-actions">
                      <button
                        type="button"
                        className="dgc-btn dgc-btn-primary"
                        onClick={() => onDownload(entry)}
                        disabled={busy}
                        aria-label={t('catalogDownloadNamed', { title: entry.title })}
                      >
                        {thisBusy ? <Spinner small /> : <Icon name="download" size={14} />}
                        {thisBusy ? t('catalogDownloading') : t('catalogDownload')}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : null}

          <p className="dgc-catalog-note">{t('catalogNoCommercial')}</p>
          <div className="dgc-dialog-actions">
            <button type="button" className="dgc-btn" onClick={onClose} disabled={busy}>{t('close')}</button>
          </div>
        </div>
      </div>
    )
  }

  function EmptyArtwork() {
    return (
      <svg viewBox="0 0 300 160" width="100%" height="auto" role="presentation" focusable="false" aria-hidden="true">
        <defs>
          <linearGradient id="dgcEmptyArt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5367ee" />
            <stop offset="1" stopColor="#9f55d7" />
          </linearGradient>
        </defs>
        <ellipse cx="150" cy="148" rx="100" ry="8" fill="var(--dsw-alias-bg-layer-2)" />
        <rect
          x="58" y="24" width="184" height="108" rx="18"
          fill="var(--dsw-alias-bg-layer-2)" stroke="var(--dsw-alias-border-l2)" strokeWidth="1.5"
        />
        <rect x="91" y="42" width="118" height="66" rx="9" fill="url(#dgcEmptyArt)" />
        <path d="M110 90l24-18-24-18z" fill="rgba(255,255,255,0.92)" />
        <rect x="150" y="53" width="10" height="10" rx="2" fill="rgba(255,255,255,0.32)" />
        <rect x="164" y="53" width="10" height="10" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="178" y="53" width="10" height="10" rx="2" fill="rgba(255,255,255,0.32)" />
        <rect x="150" y="67" width="10" height="10" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="164" y="67" width="10" height="10" rx="2" fill="rgba(255,255,255,0.42)" />
        <rect x="178" y="67" width="10" height="10" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="150" y="81" width="10" height="10" rx="2" fill="rgba(255,255,255,0.32)" />
        <rect x="164" y="81" width="10" height="10" rx="2" fill="rgba(255,255,255,0.20)" />
        <rect x="178" y="81" width="10" height="10" rx="2" fill="rgba(255,255,255,0.32)" />
        <circle cx="75" cy="83" r="6" fill="var(--dsw-alias-bg-layer-1)" stroke="var(--dsw-alias-border-l2)" strokeWidth="1.5" />
        <circle cx="225" cy="83" r="6" fill="var(--dsw-alias-bg-layer-1)" stroke="var(--dsw-alias-border-l2)" strokeWidth="1.5" />
        <rect x="112" y="117" width="34" height="5" rx="2.5" fill="var(--dsw-alias-border-l2)" />
        <rect x="154" y="117" width="34" height="5" rx="2.5" fill="var(--dsw-alias-border-l2)" />
      </svg>
    )
  }

  function Cover({ game, t }) {
    const system = systemOf(game) || SYSTEMS.snes
    const coverStyle = {
      '--dgc-cover-a': system.colors[0],
      '--dgc-cover-b': system.colors[1],
    }
    return (
      <div className="dgc-cover" style={coverStyle}>
        <div className="dgc-cover-fallback" aria-hidden="true">
          <span className="dgc-cover-mark">{system.mark}</span>
        </div>
        {game.cover ? (
          <img
            className="dgc-cover-image"
            src={game.cover}
            alt=""
            draggable={false}
            onError={(event) => { event.currentTarget.style.display = 'none' }}
          />
        ) : null}
        <span className="dgc-cover-tag">{system.label}</span>
        {game.sample ? <span className="dgc-cover-sample">{t('sampleBadge')}</span> : null}
      </div>
    )
  }

  function LibraryView({ t, onPlay, focusOnMount = false }) {
    const [games, setGames] = useState(null)
    const [autoIds, setAutoIds] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [importState, setImportState] = useState(null)
    const [importErrors, setImportErrors] = useState([])
    const [notice, setNotice] = useState(null)
    const [dragging, setDragging] = useState(false)
    const [sampleBusy, setSampleBusy] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [deleteBusy, setDeleteBusy] = useState(false)
    const [focusAfterDelete, setFocusAfterDelete] = useState(false)
    const [catalogOpen, setCatalogOpen] = useState(false)
    const [catalog, setCatalog] = useState(null)
    const [catalogLoading, setCatalogLoading] = useState(false)
    const [catalogError, setCatalogError] = useState('')
    const [catalogBusyId, setCatalogBusyId] = useState('')
    const inputRef = useRef(null)
    const titleRef = useRef(null)
    const focusHandledRef = useRef(false)
    const dragDepth = useRef(0)
    const busy = importState !== null || sampleBusy

    const notify = useCallback((text, kind = 'success') => {
      setNotice({ id: `${Date.now()}-${Math.random()}`, kind, text })
    }, [])

    useEffect(() => {
      if (!notice) return undefined
      const timer = window.setTimeout(() => setNotice(null), notice.kind === 'error' ? 8000 : 4500)
      return () => window.clearTimeout(timer)
    }, [notice])

    const refresh = useCallback(async (quiet = false) => {
      if (!quiet) setLoading(true)
      try {
        const [rows, autoList] = await Promise.all([storage.listGames(), storage.listAutoGameIds()])
        setGames(rows)
        setAutoIds(autoList)
        setLoadError('')
      } catch (error) {
        setLoadError(errorMessage(error))
      } finally {
        if (!quiet) setLoading(false)
      }
    }, [])

    useEffect(() => {
      void refresh(false)
    }, [refresh])

    async function loadCatalog() {
      setCatalogLoading(true)
      setCatalogError('')
      try {
        const response = await fetch(CATALOG_BASE)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = await response.json()
        if (!data || !Array.isArray(data.entries)) throw new Error('Unexpected catalog response')
        setCatalog(data)
      } catch (error) {
        setCatalogError(errorMessage(error))
      } finally {
        setCatalogLoading(false)
      }
    }

    function openCatalog() {
      if (busy) return
      setCatalogOpen(true)
      if (!catalog && !catalogLoading) void loadCatalog()
    }

    async function downloadCatalogEntry(entry) {
      if (catalogBusyId || busy || !entry || !Array.isArray(entry.files)) return
      setCatalogBusyId(entry.id)
      try {
        const files = []
        for (const [index, file] of entry.files.entries()) {
          const url = file.asset
            ? ASSET_BASE + file.asset.split('/').map(encodeURIComponent).join('/')
            : `${CATALOG_BASE}/${encodeURIComponent(entry.id)}/${index}`
          const response = await fetch(url)
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const blob = await response.blob()
          if (blob.size === 0) throw new Error(t('errEmpty', { name: file.fileName }))
          files.push(new File([blob], file.fileName, { type: 'application/octet-stream' }))
        }
        setCatalogOpen(false)
        setCatalogBusyId('')
        await importFiles(files)
      } catch (error) {
        notify(t('catalogDownloadError', { title: entry.title, message: errorMessage(error) }), 'error')
      } finally {
        setCatalogBusyId('')
      }
    }

    useEffect(() => {
      if (!focusOnMount || games === null || focusHandledRef.current) return undefined
      focusHandledRef.current = true
      const frame = window.requestAnimationFrame(() => {
        try { titleRef.current?.focus({ preventScroll: true }) } catch { /* ignore */ }
      })
      return () => window.cancelAnimationFrame(frame)
    }, [focusOnMount, games])

    useEffect(() => {
      if (!focusAfterDelete || games === null) return undefined
      setFocusAfterDelete(false)
      const frame = window.requestAnimationFrame(() => {
        const nextGame = document.querySelector('[data-dgc-game-id] [data-dgc-action="start"], [data-dgc-game-id] [data-dgc-action="continue"]')
        const target = nextGame || document.querySelector('[data-dgc-page="library"] [data-dgc-action="import"]')
        try { target?.focus({ preventScroll: true }) } catch { /* ignore */ }
      })
      return () => window.cancelAnimationFrame(frame)
    }, [focusAfterDelete, games])

    function openFilePicker() {
      if (busy) return
      inputRef.current?.click()
    }

    async function importFiles(picked) {
      const files = Array.from(picked || [])
      if (files.length === 0 || busy) return
      const existing = Array.isArray(games) ? [...games] : []
      const errors = []
      const consumed = new Set()
      let added = 0
      let firstName = ''
      let processed = 0
      setImportErrors([])

      // A PS1 cue sheet only boots when its referenced tracks are present.
      // Keep the group under one game, use safe ASCII names in the emulator
      // filesystem, and rewrite the cue's FILE lines to those names.
      for (let i = 0; i < files.length; i += 1) {
        const cueFile = files[i]
        if (consumed.has(cueFile) || extensionOf(cueFile.name) !== 'cue') continue
        consumed.add(cueFile)
        setImportState({ done: processed, total: files.length, name: cueFile.name })
        let text
        try {
          text = await cueFile.text()
        } catch (error) {
          errors.push(t('errRead', { name: cueFile.name, message: errorMessage(error) }))
          processed += 1
          continue
        }
        const refs = cueFileNames(text)
        if (refs.length === 0) {
          errors.push(t('errCueFormat', { name: cueFile.name }))
          processed += 1
          continue
        }
        const companions = []
        let missing = ''
        for (const ref of refs) {
          const found = files.find((file) => file.name.toLowerCase() === ref.toLowerCase())
          if (!found) { missing = ref; break }
          if (!companions.includes(found)) companions.push(found)
        }
        companions.forEach((file) => consumed.add(file))
        if (missing) {
          errors.push(t('errCueMissing', { name: cueFile.name, file: missing }))
          processed += companions.length + 1
          continue
        }
        const group = [cueFile, ...companions]
        const empty = group.find((file) => file.size === 0)
        if (empty) {
          errors.push(t('errEmpty', { name: empty.name }))
          processed += group.length
          continue
        }
        const tooBig = group.find((file) => file.size > MAX_ROM_BYTES)
        const totalSize = group.reduce((sum, file) => sum + file.size, 0)
        if (tooBig) {
          errors.push(t('errTooLarge', { name: tooBig.name }))
          processed += group.length
          continue
        }
        if (totalSize > MAX_ROM_BYTES) {
          errors.push(t('errTooLarge', { name: cueFile.name }))
          processed += group.length
          continue
        }
        if (existing.some((game) => game.fileName.toLowerCase() === cueFile.name.toLowerCase() && game.size === totalSize)) {
          errors.push(t('errDuplicate', { name: cueFile.name }))
          processed += group.length
          continue
        }
        const game = {
          id: storage.newGameId(),
          name: displayNameOf(cueFile.name),
          fileName: cueFile.name,
          system: 'psx',
          size: totalSize,
          addedAt: Date.now(),
          lastPlayedAt: null,
          sample: false,
          cover: null,
        }
        try {
          const safeCueName = emulatorRomFileName(game)
          const base = safeCueName.replace(/\.cue$/i, '')
          const mapping = new Map()
          for (const [index, companion] of companions.entries()) {
            const ext = (extensionOf(companion.name) || 'bin').replace(/[^a-z0-9]/g, '') || 'bin'
            mapping.set(companion.name.toLowerCase(), `${base}-track-${index + 1}.${ext}`)
          }
          const outFiles = [{
            fileName: safeCueName,
            data: new TextEncoder().encode(rewriteCueReferences(text, mapping)).buffer,
          }]
          for (const companion of companions) {
            outFiles.push({
              fileName: mapping.get(companion.name.toLowerCase()),
              data: await companion.arrayBuffer(),
            })
          }
          await storage.addGameFiles(game, outFiles)
          existing.push(game)
          added += 1
          if (added === 1) firstName = game.name
        } catch (error) {
          errors.push(t('errSave', { name: cueFile.name, message: errorMessage(error) }))
        }
        processed += group.length
      }

      for (let i = 0; i < files.length; i += 1) {
        const file = files[i]
        if (consumed.has(file)) continue
        consumed.add(file)
        processed += 1
        setImportState({ done: processed, total: files.length, name: file.name })
        let system = detectSystem(file.name)
        if (!system) {
          errors.push(t('errUnsupported', { name: file.name }))
          continue
        }
        if (file.size === 0) {
          errors.push(t('errEmpty', { name: file.name }))
          continue
        }
        if (file.size > MAX_ROM_BYTES) {
          errors.push(t('errTooLarge', { name: file.name }))
          continue
        }
        if (existing.some((game) => game.fileName.toLowerCase() === file.name.toLowerCase() && game.size === file.size)) {
          errors.push(t('errDuplicate', { name: file.name }))
          continue
        }
        let bytes
        try {
          bytes = await file.arrayBuffer()
        } catch (error) {
          errors.push(t('errRead', { name: file.name, message: errorMessage(error) }))
          continue
        }
        if (system.id === 'md' && extensionOf(file.name) === 'bin') {
          // A raw PS1 disc can also be named .bin. Tell it apart from a
          // Mega Drive ROM by the ISO-9660 / PlayStation volume signature.
          try {
            const probe = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 1024 * 1024))
            if (detectPlayStationImage(probe, bytes.byteLength)) system = SYSTEMS.psx
          } catch { /* keep the extension-based Mega Drive match */ }
        }
        const game = {
          id: storage.newGameId(),
          name: displayNameOf(file.name),
          fileName: file.name,
          system: system.id,
          size: file.size,
          addedAt: Date.now(),
          lastPlayedAt: null,
          sample: false,
          cover: null,
        }
        try {
          await storage.addGame(game, bytes)
        } catch (error) {
          errors.push(t('errSave', { name: file.name, message: errorMessage(error) }))
          continue
        }
        existing.push(game)
        added += 1
        if (added === 1) firstName = game.name
      }
      setImportState(null)
      setImportErrors(errors)
      await refresh(true)
      if (added > 0) {
        if (errors.length > 0) notify(t('importDoneWithSkips', { count: added, skipped: errors.length }), 'info')
        else if (added === 1) notify(t('importDoneOne', { name: firstName }))
        else notify(t('importDoneMany', { count: added }))
      }
    }

    function handleFileInput(event) {
      const picked = Array.from(event.target.files || [])
      event.target.value = ''
      void importFiles(picked)
    }

    function hasFiles(event) {
      const types = event.dataTransfer && event.dataTransfer.types
      return Boolean(types && Array.from(types).includes('Files'))
    }

    function handleDragEnter(event) {
      if (busy || !hasFiles(event)) return
      event.preventDefault()
      dragDepth.current += 1
      setDragging(true)
    }

    function handleDragOver(event) {
      if (busy || !hasFiles(event)) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
    }

    function handleDragLeave(event) {
      if (!hasFiles(event)) return
      dragDepth.current = Math.max(0, dragDepth.current - 1)
      if (dragDepth.current === 0) setDragging(false)
    }

    function handleDrop(event) {
      if (!hasFiles(event)) return
      event.preventDefault()
      dragDepth.current = 0
      setDragging(false)
      if (busy) return
      void importFiles(Array.from(event.dataTransfer.files || []))
    }

    async function playSample() {
      if (busy || importState) return
      setSampleBusy(true)
      try {
        let sample = await storage.getGame(SAMPLE_GAME.id)
        if (!sample) {
          const response = await fetch(`${ASSET_BASE}samples/${SAMPLE_GAME.fileName}`)
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const bytes = await response.arrayBuffer()
          sample = {
            id: SAMPLE_GAME.id,
            name: SAMPLE_GAME.name,
            fileName: SAMPLE_GAME.fileName,
            system: SAMPLE_GAME.system,
            size: bytes.byteLength,
            addedAt: Date.now(),
            lastPlayedAt: null,
            sample: true,
            cover: null,
          }
          await storage.addGame(sample, bytes)
          onPlay(sample, false)
          return
        }
        const auto = await storage.getAutoState(sample.id)
        onPlay(sample, Boolean(auto))
      } catch (error) {
        notify(t('sampleFailed', { message: errorMessage(error) }), 'error')
      } finally {
        setSampleBusy(false)
      }
    }

    async function startFresh(game) {
      if (busy) return
      // Ignore the old auto-resume point for this launch only. If booting
      // fails, the previous checkpoint stays available.
      onPlay(game, false)
    }

    async function confirmDelete() {
      if (!deleteTarget || deleteBusy) return
      const target = deleteTarget
      setDeleteBusy(true)
      try {
        await storage.deleteGame(target.id)
        setDeleteTarget(null)
        await refresh(true)
        setFocusAfterDelete(true)
        notify(t('deleteDone', { name: target.name }))
      } catch (error) {
        setDeleteTarget(null)
        setFocusAfterDelete(true)
        notify(t('deleteFailed', { message: errorMessage(error) }), 'error')
      } finally {
        setDeleteBusy(false)
      }
    }

    function renderCard(game) {
      const canResume = autoIds.includes(game.id)
      const playedText = game.lastPlayedAt
        ? t('lastPlayed', { time: relativeTime(game.lastPlayedAt, t) })
        : t('neverPlayed')
      return (
        <article className="dgc-card" key={game.id} data-dgc-game-id={game.id}>
          <Cover game={game} t={t} />
          <div className="dgc-card-body">
            <h3 className="dgc-card-title" title={game.name}>{game.name}</h3>
            <p className="dgc-card-file" title={game.fileName}>{game.fileName} · {formatBytes(game.size)}</p>
            <p className={`dgc-card-meta${canResume ? ' dgc-can-resume' : ''}`}>
              {canResume ? t('resumeReady') : playedText}
            </p>
            <div className="dgc-card-actions">
              <button
                type="button"
                className="dgc-btn dgc-btn-primary"
                data-dgc-action={canResume ? 'continue' : 'start'}
                aria-label={t(canResume ? 'continueNamed' : 'startNamed', { name: game.name })}
                onClick={() => onPlay(game, canResume)}
                disabled={busy}
              >
                <Icon name="play" size={13} />
                {canResume ? t('continueGame') : t('startGame')}
              </button>
              {canResume ? (
                <button
                  type="button"
                  className="dgc-btn"
                  data-dgc-action="start-fresh"
                  title={t('startFreshHint')}
                  aria-label={t('startFreshNamed', { name: game.name })}
                  onClick={() => { void startFresh(game) }}
                  disabled={busy}
                >
                  {t('startFresh')}
                </button>
              ) : null}
              <button
                type="button"
                className="dgc-btn dgc-btn-icon dgc-btn-danger"
                aria-label={t('deleteNamed', { name: game.name })}
                title={t('deleteNamed', { name: game.name })}
                data-dgc-action="delete-game"
                onClick={() => setDeleteTarget(game)}
                disabled={busy}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          </div>
        </article>
      )
    }

    function renderBody() {
      if (games === null && loading) {
        return (
          <div className="dgc-state" role="status" aria-live="polite">
            <Spinner />
            <p className="dgc-state-copy">{t('libraryLoading')}</p>
          </div>
        )
      }
      if (games === null) {
        return (
          <section className="dgc-state dgc-state-error" role="alert">
            <h2 className="dgc-state-title">{t('libraryErrorTitle')}</h2>
            <p className="dgc-state-copy">{t('libraryErrorBody', { message: loadError })}</p>
            <button type="button" className="dgc-btn" onClick={() => { void refresh(false) }}>
              <Icon name="refresh" size={14} /> {t('retry')}
            </button>
          </section>
        )
      }
      if (games.length === 0) {
        return (
          <section className="dgc-empty" aria-labelledby="dgc-empty-title">
            <div className="dgc-empty-art"><EmptyArtwork /></div>
            <h2 id="dgc-empty-title" className="dgc-empty-title">{t('emptyTitle')}</h2>
            <p className="dgc-empty-copy">{t('emptyBody')}</p>
            <div className="dgc-empty-actions">
              <button
                type="button"
                className="dgc-btn dgc-btn-primary"
                data-dgc-action="import"
                onClick={openFilePicker}
                disabled={busy}
              >
                <Icon name="plus" /> {t('importButton')}
              </button>
              <button
                type="button"
                className="dgc-btn"
                data-dgc-action="sample"
                onClick={() => { void playSample() }}
                disabled={busy}
              >
                {sampleBusy ? <Spinner small /> : <Icon name="play" size={14} />} {sampleBusy ? t('sampleBusy') : t('sampleButton')}
              </button>
              <button
                type="button"
                className="dgc-btn"
                data-dgc-action="catalog"
                onClick={openCatalog}
                disabled={busy}
              >
                <Icon name="download" size={14} /> {t('catalogButton')}
              </button>
            </div>
            <p className="dgc-empty-hint">{t('emptyHint')}</p>
            <div className="dgc-chips" role="list" aria-label={t('supportedLabel')}>
              {SYSTEM_LIST.map((system) => (
                <span className="dgc-chip" role="listitem" key={system.id}>{system.label}</span>
              ))}
            </div>
          </section>
        )
      }
      return (
        <section aria-labelledby="dgc-library-heading">
          <div className="dgc-section-head">
            <h2 id="dgc-library-heading" className="dgc-section-title">{t('libraryHeading')}</h2>
            <span className="dgc-section-count">{t('libraryCount', { count: games.length })}</span>
          </div>
          <div className="dgc-grid">
            {games.map(renderCard)}
          </div>
        </section>
      )
    }

    const showHeaderActions = Array.isArray(games) && games.length > 0
    const percent = importState ? Math.round((importState.done / Math.max(1, importState.total)) * 100) : 0

    return (
      <div
        className="dgc-page"
        data-dgc-page="library"
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <style>{CSS}</style>
        <div className="dgc-inner">
          <header className="dgc-hero">
            <div className="dgc-hero-copy">
              <p className="dgc-kicker">DSH ARCADE</p>
              <h1 ref={titleRef} className="dgc-title" tabIndex={-1}>{t('title')}</h1>
              <p className="dgc-subtitle">{t('subtitle')}</p>
            </div>
            {showHeaderActions ? (
              <div className="dgc-hero-actions">
                <button
                  type="button"
                  className="dgc-btn dgc-btn-primary"
                  data-dgc-action="import"
                  onClick={openFilePicker}
                  disabled={busy}
                >
                  <Icon name="plus" /> {importState ? t('importBusy') : t('importButton')}
                </button>
                <button
                  type="button"
                  className="dgc-btn"
                  data-dgc-action="catalog"
                  onClick={openCatalog}
                  disabled={busy}
                >
                  <Icon name="download" size={14} /> {t('catalogButton')}
                </button>
                <button
                  type="button"
                  className="dgc-btn"
                  data-dgc-action="sample"
                  onClick={() => { void playSample() }}
                  disabled={busy}
                >
                  {sampleBusy ? <Spinner small /> : <Icon name="play" size={14} />} {sampleBusy ? t('sampleBusy') : t('sampleButton')}
                </button>
              </div>
            ) : null}
          </header>

          <div className="dgc-privacy">
            <Icon name="lock" size={15} />
            <span>{t('privacy')}</span>
          </div>

          {importState ? (
            <div className="dgc-progress" role="status" aria-live="polite">
              <div className="dgc-progress-head">
                <Spinner small />
                <span>{t('importingStatus', { done: importState.done, total: importState.total, name: importState.name })}</span>
              </div>
              <div
                className="dgc-progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={importState.total}
                aria-valuenow={importState.done}
              >
                <span className="dgc-progress-fill" style={{ width: `${percent}%` }} />
              </div>
            </div>
          ) : null}

          {importErrors.length > 0 ? (
            <div className="dgc-alert" role="alert">
              <div className="dgc-alert-head">
                <span>{t('importFailedHeading')}</span>
                <button
                  type="button"
                  className="dgc-icon-btn"
                  onClick={() => setImportErrors([])}
                  aria-label={t('dismiss')}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
              <ul className="dgc-alert-list">
                {importErrors.map((message, index) => <li key={index}>{message}</li>)}
              </ul>
            </div>
          ) : null}

          {loadError && games !== null ? (
            <div className="dgc-alert" role="alert">
              <div className="dgc-alert-head">
                <span>{t('libraryErrorTitle')}</span>
                <button type="button" className="dgc-btn" onClick={() => { void refresh(false) }}>
                  {t('retry')}
                </button>
              </div>
              <p className="dgc-dialog-copy">{t('libraryErrorBody', { message: loadError })}</p>
            </div>
          ) : null}

          {renderBody()}

          <footer className="dgc-footer">
            <span>{t('footerCores')}</span>
            <span>{t('footerSample')}</span>
          </footer>
        </div>

        {dragging ? (
          <div className="dgc-drop-overlay" aria-hidden="true">
            <Icon name="plus" size={24} />
            <strong>{t('dropTitle')}</strong>
            <span>{t('dropBody')}</span>
          </div>
        ) : null}

        {deleteTarget ? (
          <ConfirmDialog
            t={t}
            title={t('deleteTitle', { name: deleteTarget.name })}
            body={t('deleteBody')}
            confirmLabel={t('confirmDelete')}
            busyLabel={t('deleteBusy')}
            busy={deleteBusy}
            danger
            onCancel={() => { if (!deleteBusy) setDeleteTarget(null) }}
            onConfirm={() => { void confirmDelete() }}
            testId="delete-game"
          />
        ) : null}

        {catalogOpen ? (
          <CatalogDialog
            t={t}
            catalog={catalog}
            loading={catalogLoading}
            error={catalogError}
            busyId={catalogBusyId}
            onClose={() => { if (!catalogBusyId) setCatalogOpen(false) }}
            onRetry={() => { void loadCatalog() }}
            onDownload={(entry) => { void downloadCatalogEntry(entry) }}
          />
        ) : null}

        {notice ? <Toast notice={notice} onClose={() => setNotice(null)} t={t} /> : null}

        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={handleFileInput}
          style={{ display: 'none' }}
          tabIndex={-1}
          aria-hidden="true"
          data-dgc-file-input="true"
        />
      </div>
    )
  }

  function PlayerView({ game, resume, t, onExit }) {
    const system = systemOf(game) || SYSTEMS.snes
    const canvasRef = useRef(null)
    const rootRef = useRef(null)
    const emuRef = useRef(null)
    const queueRef = useRef(Promise.resolve())
    const endedRef = useRef(false)
    const resumeAfterSavesRef = useRef(false)
    const resumeAfterResetRef = useRef(false)
    const autoPausedForVisibilityRef = useRef(false)
    const savesDialogRef = useRef(null)
    const resetDialogRef = useRef(null)

    const [phase, setPhase] = useState('loading')
    const [error, setError] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [shouldResume, setShouldResume] = useState(Boolean(resume))
    const [paused, setPaused] = useState(false)
    const [muted, setMuted] = useState(false)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [canvasFocused, setCanvasFocused] = useState(false)
    const [leaving, setLeaving] = useState(false)
    const [notice, setNotice] = useState(null)
    const [savesOpen, setSavesOpen] = useState(false)
    const [saveStates, setSaveStates] = useState([])
    const [saveStatesLoading, setSaveStatesLoading] = useState(false)
    const [saveStatesError, setSaveStatesError] = useState('')
    const [slotBusy, setSlotBusy] = useState(0)
    const [loadBusySlot, setLoadBusySlot] = useState(0)
    const [deleteBusySlot, setDeleteBusySlot] = useState(0)
    const [confirmDeleteSlot, setConfirmDeleteSlot] = useState(0)
    const [resetOpen, setResetOpen] = useState(false)
    const [resetBusy, setResetBusy] = useState(false)
    const [autoSaveError, setAutoSaveError] = useState(false)

    const ready = phase === 'ready'
    const savesBusy = slotBusy !== 0 || loadBusySlot !== 0 || deleteBusySlot !== 0
    const controls = CONTROLS[system.id] || []

    const runSerial = useCallback((task) => {
      const next = queueRef.current.then(task, task)
      queueRef.current = next.then(() => undefined, () => undefined)
      return next
    }, [])

    const focusCanvasSoon = useCallback(() => {
      window.setTimeout(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        try { canvas.focus({ preventScroll: true }) } catch { try { canvas.focus() } catch { /* ignore */ } }
      }, 70)
    }, [])

    function focusSlotControlSoon(slot, attribute) {
      window.setTimeout(() => {
        const element = document.querySelector(`[${attribute}="${slot}"]`)
        try { element?.focus({ preventScroll: true }) } catch { /* ignore */ }
      }, 40)
    }

    const notify = useCallback((text, kind = 'success') => {
      setNotice({ id: `${Date.now()}-${Math.random()}`, kind, text })
    }, [])

    function noteAutoSaveFailure(error) {
      console.warn('[dsh-game-center] Automatic save failed', error)
      setAutoSaveError(true)
    }

    useEffect(() => {
      if (!notice) return undefined
      const timer = window.setTimeout(() => setNotice(null), notice.kind === 'error' ? 8000 : 4500)
      return () => window.clearTimeout(timer)
    }, [notice])

    async function captureSram(emu, attempts = 8) {
      try {
        const inner = emu.getEmulator()
        const fs = emu.getEmscriptenFS()
        const path = inner.sramFilePath
        if (typeof inner.callCommand === 'function') inner.callCommand('_cmd_savefiles')
        for (let i = 0; i < attempts; i += 1) {
          try {
            const data = fs.readFile(path)
            if (data && data.byteLength > 0) {
              return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
            }
          } catch { /* no SRAM file for this game yet */ }
          if (i + 1 < attempts) await new Promise((resolve) => window.setTimeout(resolve, 40))
        }
      } catch (error) {
        noteAutoSaveFailure(error)
      }
      return null
    }

    async function captureAutoState(emu, gameId) {
      if (!emu || emu.getStatus() === 'terminated') return null
      try {
        const { state, thumbnail } = await captureEmulatorState(emu)
        const data = await state.arrayBuffer()
        const thumb = thumbnail ? await blobToDataUrl(thumbnail) : null
        await storage.putAutoState(gameId, data, thumb)
        setAutoSaveError(false)
        return thumb
      } catch (error) {
        noteAutoSaveFailure(error)
        return null
      }
    }

    async function captureCover(emu, gameId) {
      if (!emu || emu.getStatus() === 'terminated') return
      try {
        const shot = await captureEmulatorScreenshot(emu)
        if (hasModernStateApi(emu) && !(await screenshotHasContent(shot))) {
          console.warn('[dsh-game-center] Skipping a blank N64/NDS cover screenshot')
          return
        }
        const cover = await blobToDataUrl(shot)
        await storage.setGameCover(gameId, cover)
      } catch (error) {
        console.warn('[dsh-game-center] Could not save the cover screenshot', error)
      }
    }

    async function persistForExit(emu, gameId) {
      try {
        if (emu.getStatus() === 'running') emu.pause()
      } catch { /* ignore */ }
      const sram = await captureSram(emu)
      if (sram) {
        try { await storage.putSram(gameId, sram) } catch (error) {
          noteAutoSaveFailure(error)
        }
      }
      const autoThumb = await captureAutoState(emu, gameId)
      if (autoThumb) {
        try { await storage.setGameCover(gameId, autoThumb) } catch (error) {
          console.warn('[dsh-game-center] Could not use the auto-save thumbnail as the cover', error)
        }
      } else {
        await captureCover(emu, gameId)
      }
    }

    async function checkpoint(emu, gameId) {
      if (!emu || emu.getStatus() === 'terminated' || endedRef.current) return
      const sram = await captureSram(emu)
      if (sram) {
        try { await storage.putSram(gameId, sram) } catch (error) {
          noteAutoSaveFailure(error)
        }
      }
      await captureAutoState(emu, gameId)
    }

    useEffect(() => {
      let cancelled = false
      let booted = false
      const abort = new AbortController()
      const timers = []
      const rootEl = rootRef.current
      const gameId = game.id
      endedRef.current = false
      resumeAfterSavesRef.current = false
      resumeAfterResetRef.current = false
      autoPausedForVisibilityRef.current = false
      setPhase('loading')
      setError('')
      setPaused(false)
      setMuted(false)
      setCanvasFocused(false)
      setSavesOpen(false)
      setResetOpen(false)
      setAutoSaveError(false)
      setLeaving(false)

      async function boot() {
        let emu = null
        try {
          const [romRecord, sramRecord, autoRecord] = await Promise.all([
            storage.getRom(gameId),
            storage.getSram(gameId),
            shouldResume ? storage.getAutoState(gameId) : Promise.resolve(null),
          ])
          if (cancelled) return
          const hasRomFiles = Boolean(romRecord && Array.isArray(romRecord.files) && romRecord.files.length > 0)
          if (!romRecord || (!romRecord.data && !hasRomFiles)) throw new Error(t('playerErrorRomMissing'))

          const coreJs = new URL(`${ASSET_BASE}cores/${system.core}_libretro.js`, window.location.origin).href
          const coreWasm = new URL(`${ASSET_BASE}cores/${system.core}_libretro.wasm`, window.location.origin).href
          let romFiles = hasRomFiles
            ? romRecord.files.map((file) => ({
              fileName: file.fileName,
              fileContent: new Blob([file.data]),
            }))
            : {
              fileName: emulatorRomFileName(game),
              fileContent: new Blob([romRecord.data]),
            }
          if (system.id === 'psx' && !hasRomFiles && extensionOf(game.fileName) === 'bin') {
            const probe = new Uint8Array(romRecord.data, 0, Math.min(romRecord.data.byteLength, 1024 * 1024))
            const image = detectPlayStationImage(probe, romRecord.data.byteLength)
            if (image) {
              const binFileName = emulatorRomFileName(game)
              const cueFileName = binFileName.replace(/\.bin$/i, '.cue')
              const cueText = `FILE "${binFileName}" BINARY\n  TRACK 01 ${image.mode}\n    INDEX 01 00:00:00\n`
              romFiles = [
                { fileName: cueFileName, fileContent: new Blob([cueText], { type: 'text/plain' }) },
                { fileName: binFileName, fileContent: new Blob([romRecord.data]) },
              ]
            }
          }
          const biosFiles = []
          if (system.id === 'psx') {
            try {
              const response = await fetch(new URL(`${ASSET_BASE}system/openbios.bin`, window.location.origin))
              if (!response.ok) throw new Error(`HTTP ${response.status}`)
              biosFiles.push({ fileName: 'scph5501.bin', fileContent: await response.blob() })
            } catch (biosError) {
              throw new Error(t('biosFetchFailed', { message: errorMessage(biosError) }))
            }
            if (cancelled) return
          }
          const sramBlob = sramRecord && sramRecord.data && sramRecord.data.byteLength > 0
            ? new Blob([sramRecord.data])
            : undefined
          const stateBlob = autoRecord && autoRecord.data && autoRecord.data.byteLength > 0
            ? new Blob([autoRecord.data])
            : undefined
          const hasModernState = Boolean(system.modernState)

          emu = await Nostalgist.launch({
            element: canvasRef.current,
            core: { name: system.core, js: coreJs, wasm: coreWasm },
            rom: romFiles,
            ...(biosFiles.length > 0 ? { bios: biosFiles } : {}),
            sram: sramBlob,
            state: hasModernState ? undefined : stateBlob,
            size: 'auto',
            respondToGlobalEvents: false,
            emscriptenModule: { parent: canvasRef.current.parentElement },
            retroarchConfig: {
              input_player1_a: 'x',
              input_player1_b: 'z',
              input_player1_x: 's',
              input_player1_y: 'a',
              input_player1_l: 'q',
              input_player1_r: 'w',
              input_player1_l2: 'e',
              input_player1_r2: 'c',
              input_player1_r_x_plus: 'l',
              input_player1_r_x_minus: 'j',
              input_player1_r_y_plus: 'i',
              input_player1_r_y_minus: 'k',
              input_player1_select: 'rshift',
              input_player1_start: 'enter',
              input_player1_up: 'up',
              input_player1_down: 'down',
              input_player1_left: 'left',
              input_player1_right: 'right',
              input_player1_analog_dpad_mode: 1,
              autosave_interval: 10,
              savestate_auto_load: true,
              savestate_thumbnail_enable: true,
              video_smooth: false,
              system_directory: '/home/web_user/retroarch/userdata/system',
            },
            retroarchCoreConfig: system.id === 'psx'
              ? { pcsx_rearmed_bios: 'auto', pcsx_rearmed_show_bios_bootlogo: 'false' }
              : {},
            onLog: (event) => {
              if (event && (event.level === 'error' || event.level === 'warn')) {
                console.warn('[dsh-game-center]', event.message)
              }
            },
            signal: abort.signal,
          })

          if (cancelled) {
            try { emu.exit({ removeCanvas: false }) } catch { /* ignore */ }
            return
          }

          if (stateBlob && hasModernState) {
            await restoreEmulatorState(emu, await stateBlob.arrayBuffer())
            if (cancelled) {
              try { emu.exit({ removeCanvas: false }) } catch { /* ignore */ }
              return
            }
          }

          booted = true
          emuRef.current = emu
          setPhase('ready')
          setPaused(false)
          if (stateBlob) notify(t('resumedProgress'))
          focusCanvasSoon()

          timers.push(window.setInterval(() => {
            if (endedRef.current || emuRef.current !== emu || emu.getStatus() !== 'running') return
            void runSerial(async () => {
              if (emu.getStatus() === 'terminated' || endedRef.current) return
              const sram = await captureSram(emu)
              if (sram) await storage.putSram(gameId, sram)
            }).catch((error) => noteAutoSaveFailure(error))
          }, 30000))

          timers.push(window.setInterval(() => {
            if (endedRef.current || emuRef.current !== emu || emu.getStatus() !== 'running') return
            void runSerial(() => captureAutoState(emu, gameId))
              .catch((error) => noteAutoSaveFailure(error))
          }, 60000))
        } catch (launchError) {
          if (cancelled) return
          console.error('[dsh-game-center] Could not start the emulator', launchError)
          setError(errorMessage(launchError))
          setPhase('error')
          if (emu) {
            try { emu.exit({ removeCanvas: false }) } catch { /* ignore */ }
          }
          if (emuRef.current === emu) emuRef.current = null
        }
      }

      void boot()

      return () => {
        cancelled = true
        // Nostalgist uses the launch signal for later save/screenshot waits
        // too, so only abort while the launch is still in flight.
        if (!booted) abort.abort()
        for (const id of timers) window.clearInterval(id)
        const emu = emuRef.current
        if (emu && emuRef.current === emu) emuRef.current = null
        if (emu && !endedRef.current) {
          endedRef.current = true
          void runSerial(async () => {
            await persistForExit(emu, gameId)
            try { emu.exit({ removeCanvas: false }) } catch (error) {
              console.warn('[dsh-game-center] Could not release the emulator', error)
            }
          }).catch((error) => console.warn('[dsh-game-center] Could not save before leaving', error))
        }
        if (rootEl && document.fullscreenElement === rootEl) {
          document.exitFullscreen().catch(() => {})
        }
      }
    }, [game.id, attempt, shouldResume, runSerial, focusCanvasSoon])

    useEffect(() => {
      const rootEl = rootRef.current
      function onFullscreenChange() {
        setIsFullscreen(Boolean(rootEl) && document.fullscreenElement === rootEl)
      }
      document.addEventListener('fullscreenchange', onFullscreenChange)
      onFullscreenChange()
      return () => {
        document.removeEventListener('fullscreenchange', onFullscreenChange)
        if (rootEl && document.fullscreenElement === rootEl) {
          document.exitFullscreen().catch(() => {})
        }
      }
    }, [])

    useEffect(() => {
      function onVisibilityChange() {
        if (document.visibilityState === 'visible') {
          // Fullscreen transitions on macOS and ordinary tab switches can emit
          // a brief hidden -> visible pair. Resume only the pause that this
          // handler itself created, never a pause the user chose manually.
          if (autoPausedForVisibilityRef.current) {
            autoPausedForVisibilityRef.current = false
            const visibleEmu = emuRef.current
            if (visibleEmu && visibleEmu.getStatus() === 'paused') {
              try { visibleEmu.resume(); setPaused(false) } catch { /* ignore */ }
            }
          }
          return
        }
        if (document.visibilityState !== 'hidden') return
        const emu = emuRef.current
        if (!emu) return
        if (emu.getStatus() === 'running') {
          try {
            emu.pause()
            setPaused(true)
            autoPausedForVisibilityRef.current = true
          } catch { /* ignore */ }
        }
        void runSerial(() => checkpoint(emu, game.id)).catch((error) => {
          console.warn('[dsh-game-center] Could not checkpoint after hiding the page', error)
        })
      }
      function onPageHide() {
        const emu = emuRef.current
        if (!emu || endedRef.current) return
        void runSerial(() => checkpoint(emu, game.id)).catch(() => {})
      }
      document.addEventListener('visibilitychange', onVisibilityChange)
      window.addEventListener('pagehide', onPageHide)
      return () => {
        document.removeEventListener('visibilitychange', onVisibilityChange)
        window.removeEventListener('pagehide', onPageHide)
      }
    }, [game.id, runSerial])

    async function loadSaveStates() {
      setSaveStatesLoading(true)
      setSaveStatesError('')
      try {
        setSaveStates(await storage.listManualStates(game.id))
      } catch (loadError) {
        setSaveStatesError(errorMessage(loadError))
      } finally {
        setSaveStatesLoading(false)
      }
    }

    function openSaves() {
      if (!ready) return
      const emu = emuRef.current
      resumeAfterSavesRef.current = Boolean(emu && emu.getStatus() === 'running')
      if (resumeAfterSavesRef.current) {
        try { emu.pause(); setPaused(true) } catch { /* ignore */ }
      }
      setConfirmDeleteSlot(0)
      setSavesOpen(true)
      void loadSaveStates()
    }

    function closeSaves() {
      if (savesBusy) return
      setSavesOpen(false)
      setConfirmDeleteSlot(0)
      if (resumeAfterSavesRef.current) {
        resumeAfterSavesRef.current = false
        try { emuRef.current?.resume(); setPaused(false) } catch { /* ignore */ }
      }
      focusCanvasSoon()
    }

    function safeCloseSaves() {
      if (savesBusy) return
      closeSaves()
    }

    async function saveToSlot(slot) {
      const emu = emuRef.current
      if (!emu || !ready || savesBusy) return
      setSlotBusy(slot)
      try {
        const { state, thumbnail } = await runSerial(() => captureEmulatorState(emu))
        const data = await state.arrayBuffer()
        const thumb = thumbnail ? await blobToDataUrl(thumbnail) : null
        await storage.putManualState(game.id, slot, data, thumb)
        await loadSaveStates()
        notify(t('savedSlot', { n: slot }))
      } catch (saveError) {
        notify(t('saveFailed', { message: errorMessage(saveError) }), 'error')
      } finally {
        setSlotBusy(0)
      }
    }

    async function loadSlot(slot) {
      const emu = emuRef.current
      const record = saveStates.find((state) => state.slot === slot)
      if (!emu || !ready || !record || savesBusy) return
      setLoadBusySlot(slot)
      try {
        await runSerial(() => restoreEmulatorState(emu, record.data))
        notify(t('loadedSlot', { n: slot }))
      } catch (loadError) {
        notify(t('loadFailed', { message: errorMessage(loadError) }), 'error')
      } finally {
        setLoadBusySlot(0)
      }
    }

    async function deleteSlot(slot) {
      if (savesBusy) return
      setDeleteBusySlot(slot)
      try {
        await storage.deleteManualState(game.id, slot)
        setConfirmDeleteSlot(0)
        await loadSaveStates()
        focusSlotControlSoon(slot, 'data-dgc-save-slot')
        notify(t('deleteSlotDone', { n: slot }))
      } catch (deleteError) {
        notify(t('deleteSlotFailed', { message: errorMessage(deleteError) }), 'error')
      } finally {
        setDeleteBusySlot(0)
      }
    }

    function openReset() {
      if (!ready) return
      const emu = emuRef.current
      resumeAfterResetRef.current = Boolean(emu && emu.getStatus() === 'running')
      if (resumeAfterResetRef.current) {
        try { emu.pause(); setPaused(true) } catch { /* ignore */ }
      }
      setResetOpen(true)
    }

    function cancelReset() {
      if (resetBusy) return
      setResetOpen(false)
      if (resumeAfterResetRef.current) {
        resumeAfterResetRef.current = false
        try { emuRef.current?.resume(); setPaused(false) } catch { /* ignore */ }
      }
      focusCanvasSoon()
    }

    async function doReset() {
      const emu = emuRef.current
      if (!emu || resetBusy) return
      setResetBusy(true)
      try {
        await runSerial(async () => {
          if (emu.getStatus() !== 'terminated') emu.restart()
        })
        resumeAfterResetRef.current = false
        setResetOpen(false)
        setPaused(false)
        notify(t('resetDone'))
        focusCanvasSoon()
      } catch (resetError) {
        notify(t('resetFailed', { message: errorMessage(resetError) }), 'error')
      } finally {
        setResetBusy(false)
      }
    }

    function togglePause() {
      const emu = emuRef.current
      if (!emu || !ready) return
      try {
        if (emu.getStatus() === 'running') {
          emu.pause()
          setPaused(true)
        } else if (emu.getStatus() === 'paused') {
          emu.resume()
          setPaused(false)
        }
        focusCanvasSoon()
      } catch (error) {
        console.warn('[dsh-game-center] Could not toggle pause', error)
      }
    }

    function toggleMute() {
      const emu = emuRef.current
      if (!emu || !ready) return
      try {
        emu.sendCommand('MUTE')
        setMuted((value) => !value)
        focusCanvasSoon()
      } catch (error) {
        console.warn('[dsh-game-center] Could not toggle audio', error)
      }
    }

    async function toggleFullscreen() {
      const element = rootRef.current
      if (!element) return
      try {
        if (document.fullscreenElement === element) {
          await document.exitFullscreen()
        } else if (typeof element.requestFullscreen !== 'function') {
          notify(t('fullscreenUnsupported'), 'error')
          return
        } else {
          await element.requestFullscreen()
        }
        focusCanvasSoon()
      } catch (fullscreenError) {
        notify(t('fullscreenFailed', { message: errorMessage(fullscreenError) }), 'error')
      }
    }

    async function leaveToLibrary() {
      if (leaving) return
      const emu = emuRef.current
      if (!emu) {
        endedRef.current = true
        onExit()
        return
      }
      setLeaving(true)
      endedRef.current = true
      try {
        await runSerial(async () => {
          await persistForExit(emu, game.id)
          try { emu.exit({ removeCanvas: false }) } catch (error) {
            console.warn('[dsh-game-center] Could not release the emulator', error)
          }
        })
      } catch (error) {
        console.warn('[dsh-game-center] Could not save before leaving', error)
        try { emu.exit({ removeCanvas: false }) } catch { /* ignore */ }
      }
      onExit()
    }

    function retryBoot() {
      setPhase('loading')
      setError('')
      setAttempt((value) => value + 1)
    }

    async function startFreshAfterError() {
      setShouldResume(false)
      setPhase('loading')
      setError('')
      setAttempt((value) => value + 1)
    }

    function handleCanvasKeyDown(event) {
      if (phase !== 'ready' || event.metaKey || event.ctrlKey || event.altKey) return
      if (GAME_KEY_CODES.has(event.code)) event.preventDefault()
    }

    useModalFocus(savesOpen, savesDialogRef, safeCloseSaves, false)
    useModalFocus(resetOpen, resetDialogRef, () => { if (!resetBusy) cancelReset() }, false)

    useEffect(() => {
      if (!confirmDeleteSlot) return undefined
      const frame = window.requestAnimationFrame(() => {
        const cancel = document.querySelector(`[data-dgc-cancel-delete-slot="${confirmDeleteSlot}"]`)
        try { cancel?.focus({ preventScroll: true }) } catch { /* ignore */ }
      })
      return () => window.cancelAnimationFrame(frame)
    }, [confirmDeleteSlot])

    const stateBySlot = new Map(saveStates.map((state) => [state.slot, state]))
    const modalOpen = savesOpen || resetOpen

    return (
      <div
        ref={rootRef}
        className="dgc-page dgc-player"
        data-dgc-page="player"
        data-dgc-phase={phase}
        data-dgc-paused={paused ? 'true' : 'false'}
        data-dgc-fullscreen={isFullscreen ? 'true' : 'false'}
      >
        <style>{CSS}</style>
        <div className="dgc-inner dgc-player-inner">
          <header className="dgc-player-head">
            <button
              type="button"
              className="dgc-btn dgc-btn-quiet dgc-back"
              onClick={() => { void leaveToLibrary() }}
              disabled={leaving}
              data-dgc-action="back"
            >
              <Icon name="back" size={15} />
              {leaving ? t('leaving') : t('backToLibrary')}
            </button>
            <div className="dgc-player-titles">
              <h1 className="dgc-player-title" title={game.name}>{game.name}</h1>
              <div className="dgc-player-sub">
                <span>{system.label}</span>
                <span aria-hidden="true">·</span>
                <span>{game.fileName}</span>
              </div>
            </div>
            {ready ? (
              <span className="dgc-status" data-state={paused ? 'paused' : 'running'}>
                <span className="dgc-status-dot" aria-hidden="true" />
                {paused ? t('pausedStatus') : t('runningStatus')}
              </span>
            ) : null}
          </header>

          <section
            className="dgc-stage"
            data-dgc-stage="true"
            style={{ aspectRatio: system.aspect, '--dgc-stage-ratio': String(system.ratio) }}
          >
            <canvas
              ref={canvasRef}
              className="dgc-canvas"
              data-dgc-canvas="true"
              tabIndex={ready ? 0 : -1}
              aria-label={t('canvasLabel', { name: game.name })}
              aria-hidden={ready ? undefined : true}
              onFocus={() => setCanvasFocused(true)}
              onBlur={() => setCanvasFocused(false)}
              onKeyDown={handleCanvasKeyDown}
            />

            {phase === 'loading' ? (
              <div className="dgc-stage-overlay" role="status" aria-live="polite">
                <Spinner />
                <p className="dgc-stage-overlay-title">{t('playerLoading')}</p>
                <p className="dgc-stage-overlay-copy">{t('playerPreparing', { system: system.label })}</p>
              </div>
            ) : null}

            {phase === 'error' ? (
              <div className="dgc-stage-overlay" role="alert">
                <p className="dgc-stage-overlay-title">{t('playerErrorTitle')}</p>
                <p className="dgc-stage-overlay-copy">{t('playerErrorBody', { message: error })}</p>
                <div className="dgc-stage-actions">
                  <button type="button" className="dgc-btn dgc-btn-primary" onClick={retryBoot} data-dgc-action="retry">
                    <Icon name="refresh" size={14} /> {t('retry')}
                  </button>
                  {shouldResume ? (
                    <button
                      type="button"
                      className="dgc-btn"
                      onClick={() => { void startFreshAfterError() }}
                      data-dgc-action="fresh-after-error"
                    >
                      {t('startFresh')}
                    </button>
                  ) : null}
                  <button type="button" className="dgc-btn" onClick={() => { void leaveToLibrary() }} data-dgc-action="back">
                    {t('backToLibrary')}
                  </button>
                </div>
              </div>
            ) : null}
          </section>

          <div className="dgc-player-controls">
            <div className="dgc-control-group">
              <button
                type="button"
                className="dgc-btn"
                onClick={togglePause}
                disabled={!ready}
                data-dgc-action="pause"
              >
                <Icon name={paused ? 'play' : 'pause'} size={14} />
                {paused ? t('resume') : t('pause')}
              </button>
              <button
                type="button"
                className="dgc-btn"
                onClick={openSaves}
                disabled={!ready}
                data-dgc-action="open-saves"
              >
                <Icon name="save" size={14} />
                {t('savesButton')}
              </button>
              <button
                type="button"
                className="dgc-btn"
                onClick={openReset}
                disabled={!ready}
                data-dgc-action="reset"
              >
                <Icon name="refresh" size={14} />
                {t('restart')}
              </button>
              <button
                type="button"
                className="dgc-btn"
                onClick={() => { void toggleFullscreen() }}
                disabled={!ready}
                data-dgc-action="fullscreen"
              >
                {isFullscreen ? t('exitFullscreen') : t('fullscreen')}
              </button>
              <button
                type="button"
                className="dgc-btn"
                onClick={toggleMute}
                disabled={!ready}
                data-dgc-action="mute"
              >
                <Icon name="sound" size={14} />
                {muted ? t('unmute') : t('mute')}
              </button>
            </div>
            <span className="dgc-focus-hint" data-ready={canvasFocused ? 'true' : 'false'}>
              {canvasFocused ? t('keyboardReady') : t('focusHint')}
            </span>
          </div>

          {autoSaveError ? (
            <div className="dgc-autosave-alert" role="alert">
              <span>{t('autoSaveFailed')}</span>
              <button type="button" className="dgc-btn" onClick={openSaves} disabled={!ready}>
                {t('savesButton')}
              </button>
            </div>
          ) : null}

          <details className="dgc-keys">
            <summary>{t('keyboardHelp')}</summary>
            <div className="dgc-keys-body">
              <ul className="dgc-keys-list">
                {controls.map((control, index) => (
                  <li key={index}>
                    {control.keys.map((key) => <kbd key={key}>{key}</kbd>)}
                    <span className="dgc-keys-name">{t(control.nameKey)}</span>
                  </li>
                ))}
              </ul>
              <p className="dgc-keys-note">{t('autoSaveNote')}</p>
            </div>
          </details>
        </div>

        {notice ? <Toast notice={notice} onClose={() => setNotice(null)} t={t} /> : null}

        {savesOpen ? (
          <div className="dgc-modal-layer">
            <div
              ref={savesDialogRef}
              className="dgc-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dgc-saves-title"
              tabIndex={-1}
              data-dgc-modal="saves"
            >
              <div className="dgc-dialog-head">
                <div>
                  <h2 id="dgc-saves-title" className="dgc-dialog-title">{t('savesTitle')}</h2>
                  <p className="dgc-dialog-copy">{t('savesHint')}</p>
                </div>
                <button
                  type="button"
                  className="dgc-icon-btn"
                  aria-label={t('close')}
                  onClick={safeCloseSaves}
                  disabled={savesBusy}
                >
                  <Icon name="x" size={16} />
                </button>
              </div>

              {saveStatesLoading ? (
                <div className="dgc-slots-loading" role="status">
                  <Spinner small />
                  <span>{t('savesLoading')}</span>
                </div>
              ) : null}

              {saveStatesError ? (
                <div className="dgc-alert" role="alert">
                  <div className="dgc-alert-head">
                    <span>{t('savesError', { message: saveStatesError })}</span>
                    <button type="button" className="dgc-btn" onClick={() => { void loadSaveStates() }}>
                      {t('retry')}
                    </button>
                  </div>
                </div>
              ) : null}

              {!saveStatesLoading && !saveStatesError && saveStates.length === 0 ? (
                <p className="dgc-dialog-copy dgc-saves-empty">{t('savesEmpty')}</p>
              ) : null}

              <div className="dgc-slots">
                {SAVE_SLOTS.map((slot) => {
                  const state = stateBySlot.get(slot)
                  const confirming = confirmDeleteSlot === slot
                  const slotWorking = slotBusy === slot || loadBusySlot === slot || deleteBusySlot === slot
                  return (
                    <section className="dgc-slot" key={slot} data-dgc-slot={slot}>
                      <div className="dgc-slot-thumb">
                        {state && state.thumbnail
                          ? <img src={state.thumbnail} alt="" draggable={false} />
                          : <span>{state ? t('saveStateNoThumb') : t('emptySlot')}</span>}
                      </div>
                      <div className="dgc-slot-title">{t('slot', { n: slot })}</div>
                      <p className="dgc-slot-time">
                        {state ? t('slotSavedAt', { time: formatTimestamp(state.updatedAt) }) : t('emptySlot')}
                      </p>
                      {confirming ? (
                        <div className="dgc-slot-confirm">
                          <span className="dgc-slot-confirm-label">{t('deleteSlotQuestion')}</span>
                          <div className="dgc-slot-confirm-actions">
                            <button
                              type="button"
                              className="dgc-btn"
                              onClick={() => {
                                setConfirmDeleteSlot(0)
                                focusSlotControlSoon(slot, 'data-dgc-delete-slot')
                              }}
                              disabled={deleteBusySlot !== 0}
                              data-dgc-cancel-delete-slot={slot}
                            >
                              {t('cancel')}
                            </button>
                            <button
                              type="button"
                              className="dgc-btn dgc-btn-danger"
                              onClick={() => { void deleteSlot(slot) }}
                              disabled={deleteBusySlot !== 0}
                              data-dgc-confirm-delete-slot={slot}
                            >
                              {deleteBusySlot === slot ? t('deleteBusy') : t('confirmDelete')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="dgc-slot-actions">
                          <button
                            type="button"
                            className="dgc-btn dgc-btn-primary"
                            aria-label={t('saveToSlotNamed', { n: slot, name: game.name })}
                            onClick={() => { void saveToSlot(slot) }}
                            disabled={savesBusy}
                            data-dgc-save-slot={slot}
                          >
                            {slotBusy === slot ? t('savingSlot') : t('saveToSlot')}
                          </button>
                          <button
                            type="button"
                            className="dgc-btn"
                            aria-label={t('readSlotNamed', { n: slot, name: game.name })}
                            onClick={() => { void loadSlot(slot) }}
                            disabled={!state || savesBusy}
                            data-dgc-load-slot={slot}
                          >
                            {loadBusySlot === slot ? t('readingSlot') : t('readSlot')}
                          </button>
                          {state ? (
                            <button
                              type="button"
                              className="dgc-btn dgc-btn-icon dgc-btn-danger"
                              aria-label={t('deleteSlot', { n: slot })}
                              title={t('deleteSlot', { n: slot })}
                              onClick={() => setConfirmDeleteSlot(slot)}
                              disabled={savesBusy}
                              data-dgc-delete-slot={slot}
                            >
                              <Icon name="trash" size={14} />
                            </button>
                          ) : null}
                        </div>
                      )}
                    </section>
                  )
                })}
              </div>
              <div className="dgc-dialog-actions">
                <button type="button" className="dgc-btn" onClick={safeCloseSaves} disabled={savesBusy}>
                  {t('close')}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {resetOpen ? (
          <div className="dgc-modal-layer">
            <div
              ref={resetDialogRef}
              className="dgc-dialog dgc-dialog-small"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dgc-reset-title"
              tabIndex={-1}
              data-dgc-modal="reset"
            >
              <div className="dgc-dialog-head">
                <h2 id="dgc-reset-title" className="dgc-dialog-title">{t('resetTitle')}</h2>
              </div>
              <p className="dgc-dialog-copy">{t('resetBody')}</p>
              <div className="dgc-dialog-actions">
                <button type="button" className="dgc-btn" onClick={cancelReset} disabled={resetBusy}>
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  className="dgc-btn dgc-btn-danger"
                  onClick={() => { void doReset() }}
                  disabled={resetBusy}
                  data-dgc-action="confirm-reset"
                >
                  {resetBusy ? t('resetting') : t('confirmReset')}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    )
  }

  function GameCenterPage(props) {
    const t = props.t
    const [active, setActive] = useState(null)
    const [focusLibraryOnReturn, setFocusLibraryOnReturn] = useState(false)
    const sessionRef = useRef(0)

    function handlePlay(game, resume) {
      sessionRef.current += 1
      setFocusLibraryOnReturn(false)
      setActive({ key: sessionRef.current, game, resume: Boolean(resume) })
      storage.markGamePlayed(game.id).catch((error) => {
        console.warn('[dsh-game-center] Could not update the last-played time', error)
      })
    }

    if (active) {
      return (
        <PlayerView
          key={active.key}
          game={active.game}
          resume={active.resume}
          t={t}
          onExit={() => {
            setFocusLibraryOnReturn(true)
            setActive(null)
          }}
        />
      )
    }

    return <LibraryView t={t} onPlay={handlePlay} focusOnMount={focusLibraryOnReturn} />
  }

  return {
    inject: ['slots', 'locale'],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-game-center: locale dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
      }, GameCenterPage)), 'dsh-game-center: main panel')

      ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 40,
        label: () => t('panel'),
        locale: NS,
      }, ArcadePanelIcon)), 'dsh-game-center: sidebar entry')
    },
  }
}

const CSS = `
  .dgc-page {
    position: relative;
    height: 100%;
    overflow-y: auto;
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-bg-base);
  }
  .dgc-page, .dgc-page *, .dgc-page *::before, .dgc-page *::after { box-sizing: border-box; }
  .dgc-inner {
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
    padding: calc(26px + var(--dsh-frame-top-clearance, 0px)) clamp(16px, 3vw, 36px) 48px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    container-type: inline-size;
    container-name: dgcpage;
  }
  .dgc-hero { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
  .dgc-hero-copy { min-width: 0; max-width: 700px; }
  .dgc-kicker {
    margin: 0 0 4px; font-size: 11px; line-height: 16px; font-weight: 600;
    letter-spacing: 0.14em; color: var(--dsw-alias-brand-primary);
  }
  .dgc-title { margin: 0; font-size: 24px; line-height: 32px; font-weight: 500; letter-spacing: -0.01em; }
  .dgc-title:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 4px; border-radius: 4px; }
  .dgc-subtitle { margin: 6px 0 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
  .dgc-hero-actions { flex: none; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding-top: 4px; }

  .dgc-btn {
    appearance: none; font: inherit; font-size: 13px; line-height: 18px;
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 32px; padding: 0 12px; box-sizing: border-box;
    border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px;
    background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
    cursor: pointer; white-space: nowrap;
  }
  .dgc-btn svg { flex: none; }
  .dgc-btn:disabled { opacity: 0.46; cursor: default; }
  .dgc-btn-primary {
    background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base);
    border-color: transparent; font-weight: 500;
  }
  .dgc-btn-danger { color: var(--dsw-alias-state-error-primary); }
  .dgc-btn-icon { width: 32px; padding: 0; flex: none; }
  .dgc-btn-quiet { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
  .dgc-icon-btn {
    appearance: none; display: inline-flex; align-items: center; justify-content: center;
    min-width: 26px; min-height: 26px; padding: 2px; border: 0; border-radius: 6px;
    background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
  }
  .dgc-page button:focus-visible, .dgc-page summary:focus-visible {
    outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
  }
  .dgc-page .dgc-icon-btn:focus-visible { outline-offset: 1px; }
  .dgc-btn:disabled, .dgc-icon-btn:disabled { cursor: default; }

  @media (hover: hover) {
    .dgc-btn:hover:not(:disabled), .dgc-icon-btn:hover:not(:disabled) {
      background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2);
    }
    .dgc-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-brand-primary); opacity: 0.9; }
    .dgc-btn-quiet:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
    .dgc-card:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); }
    .dgc-icon-btn:hover:not(:disabled) { border-color: transparent; }
  }

  .dgc-privacy {
    display: flex; align-items: flex-start; gap: 8px; padding: 9px 12px;
    border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 10px;
    background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);
    font-size: 12px; line-height: 18px;
  }
  .dgc-privacy svg { flex: none; margin-top: 1px; color: var(--dsw-alias-brand-primary); }

  .dgc-empty {
    display: flex; flex-direction: column; align-items: center; text-align: center;
    gap: 0; padding: 26px 24px 24px; border: 1px dashed var(--dsw-alias-border-l2);
    border-radius: 16px;
    background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, var(--dsw-alias-bg-base));
  }
  .dgc-empty-art { width: min(240px, 60%); margin-bottom: 6px; }
  .dgc-empty-title { margin: 4px 0 0; font-size: 18px; line-height: 26px; font-weight: 500; }
  .dgc-empty-copy {
    margin: 6px 0 0; max-width: 560px; font-size: 13px; line-height: 20px;
    color: var(--dsw-alias-label-secondary);
  }
  .dgc-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 16px; }
  .dgc-empty-actions .dgc-btn { min-height: 36px; padding: 0 16px; }
  .dgc-empty-hint { margin: 12px 0 0; font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); }
  .dgc-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 14px; }
  .dgc-chip {
    display: inline-flex; align-items: center; padding: 1px 8px; border: 0.5px solid var(--dsw-alias-border-l2);
    border-radius: 999px; background: var(--dsw-alias-bg-layer-1);
    font-size: 11px; line-height: 18px; color: var(--dsw-alias-label-secondary); white-space: nowrap;
  }

  .dgc-section-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 0 8px; }
  .dgc-section-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 500; }
  .dgc-section-count { font-size: 12px; color: var(--dsw-alias-label-secondary); }
  .dgc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
  .dgc-card {
    display: flex; flex-direction: column; min-width: 0; overflow: hidden;
    border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 14px;
    background: var(--dsw-alias-bg-layer-1);
    transition: border-color 140ms ease;
  }
  .dgc-cover { position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: #111827; isolation: isolate; }
  .dgc-cover-fallback {
    position: absolute; inset: 0; z-index: 0; display: flex; align-items: flex-end; justify-content: flex-start;
    padding: 13px; overflow: hidden;
    background: linear-gradient(135deg, var(--dgc-cover-a), var(--dgc-cover-b));
  }
  .dgc-cover-fallback::before {
    content: ""; position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.075) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.075) 1px, transparent 1px);
    background-size: 22px 22px;
  }
  .dgc-cover-fallback::after {
    content: ""; position: absolute; width: 136px; height: 136px; right: -42px; top: -48px;
    border-radius: 50%; border: 20px solid rgba(255,255,255,0.11);
  }
  .dgc-cover-mark {
    position: relative; z-index: 1;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 36px; line-height: 1; font-weight: 800; letter-spacing: 0.05em;
    color: rgba(255,255,255,0.94);
  }
  .dgc-cover-image {
    position: absolute; inset: 0; z-index: 1; display: block;
    width: 100%; height: 100%; object-fit: cover; background: #000;
    image-rendering: pixelated;
  }
  .dgc-cover-tag {
    position: absolute; top: 8px; left: 8px; z-index: 2;
    padding: 2px 8px; border: 1px solid rgba(255,255,255,0.24); border-radius: 999px;
    background: rgba(0,0,0,0.68); color: #fff;
    font-size: 12px; line-height: 18px; backdrop-filter: blur(4px);
  }
  .dgc-cover-sample {
    position: absolute; top: 8px; right: 8px; z-index: 2;
    padding: 2px 7px; border-radius: 999px; background: #f5d889; color: #3b2d08;
    font-size: 10px; line-height: 16px; font-weight: 600;
  }
  .dgc-card-body { display: flex; flex-direction: column; flex: 1; gap: 8px; min-width: 0; padding: 12px; }
  .dgc-card-title {
    margin: 0; font-size: 14px; line-height: 20px; font-weight: 600;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .dgc-card-file {
    margin: -2px 0 0; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .dgc-card-meta { margin: 0; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
  .dgc-card-meta.dgc-can-resume { color: var(--dsw-alias-state-success-primary); }
  .dgc-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: auto; padding-top: 2px; }
  .dgc-card-actions .dgc-btn-primary { flex: 1 1 auto; }

  .dgc-footer {
    display: flex; flex-wrap: wrap; gap: 4px 16px; padding-top: 2px;
    font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary);
  }

  .dgc-progress {
    display: flex; flex-direction: column; gap: 6px; padding: 9px 12px;
    border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 10px;
    background: var(--dsw-alias-bg-layer-1);
  }
  .dgc-progress-head { display: flex; align-items: center; gap: 8px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
  .dgc-progress-track { height: 3px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); }
  .dgc-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-brand-primary); transition: width 180ms ease; }
  .dgc-alert {
    display: flex; flex-direction: column; gap: 5px; padding: 9px 12px;
    border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l2));
    border-radius: 10px; background: var(--dsw-alias-bg-layer-1);
  }
  .dgc-alert-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; line-height: 18px; font-weight: 600; color: var(--dsw-alias-state-error-primary); }
  .dgc-alert-list { margin: 0; padding-left: 18px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
  .dgc-dialog-copy { margin: 7px 0 0; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
  .dgc-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 240px; padding: 28px 16px; text-align: center; }
  .dgc-state-title { margin: 6px 0 0; font-size: 15px; line-height: 22px; font-weight: 500; }
  .dgc-state-copy { margin: 0; max-width: 520px; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
  .dgc-state-error .dgc-state-title { color: var(--dsw-alias-state-error-primary); }

  .dgc-spinner {
    display: inline-block; width: 18px; height: 18px; flex: none; box-sizing: border-box;
    border-radius: 50%; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary);
    animation: dgc-spin 850ms linear infinite;
  }
  .dgc-spinner-small { width: 13px; height: 13px; border-width: 1.5px; }
  @keyframes dgc-spin { to { transform: rotate(360deg); } }

  .dgc-toast {
    position: fixed; left: 50%; bottom: 24px; z-index: 1200; transform: translateX(-50%);
    display: flex; align-items: center; gap: 8px; max-width: min(92vw, 620px);
    padding: 9px 10px 9px 13px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 10px;
    background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
    box-shadow: 0 8px 30px rgba(0,0,0,0.22);
    font-size: 13px; line-height: 20px;
  }
  .dgc-toast-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l2)); }
  .dgc-toast-text { min-width: 0; overflow-wrap: anywhere; }
  .dgc-toast-close { flex: none; }

  .dgc-drop-overlay {
    position: absolute; inset: 10px; z-index: 800; pointer-events: none;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    border: 2px dashed var(--dsw-alias-brand-primary); border-radius: 16px;
    background: color-mix(in srgb, var(--dsw-alias-bg-base) 84%, transparent);
    color: var(--dsw-alias-label-primary); text-align: center; padding: 20px;
  }
  .dgc-drop-overlay strong { font-size: 17px; line-height: 25px; font-weight: 500; }
  .dgc-drop-overlay span { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }

  .dgc-player-inner { max-width: 1220px; gap: 12px; padding-bottom: 34px; }
  .dgc-player-head { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 12px; }
  .dgc-back { flex: none; padding-left: 8px; color: var(--dsw-alias-label-secondary); }
  .dgc-player-titles { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .dgc-player-title { margin: 0; font-size: 18px; line-height: 25px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dgc-player-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
  .dgc-status {
    display: inline-flex; align-items: center; gap: 5px; flex: none;
    padding: 2px 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 999px;
    background: var(--dsw-alias-bg-layer-1); font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary);
  }
  .dgc-status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
  .dgc-status[data-state="paused"] .dgc-status-dot { background: var(--dsw-alias-state-warn-primary); }

  .dgc-stage {
    position: relative; width: 100%; max-width: 100%; margin: 0 auto;
    overflow: hidden; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 12px;
    background: #000;
  }
  @media (min-height: 640px) {
    .dgc-stage { max-width: min(100%, calc((100dvh - 320px) * var(--dgc-stage-ratio, 1.333333))); }
  }
  .dgc-canvas {
    display: block; width: 100%; height: 100%; background: #000;
    image-rendering: pixelated; image-rendering: crisp-edges; outline: none;
  }
  .dgc-canvas:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -3px; }
  .dgc-stage-overlay {
    position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 8px; padding: 22px; text-align: center;
    background: rgba(5, 7, 12, 0.9); color: #fff;
  }
  .dgc-stage-overlay-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 600; color: #fff; }
  .dgc-stage-overlay-copy { margin: 0; max-width: 480px; font-size: 12px; line-height: 18px; color: rgba(255,255,255,0.74); overflow-wrap: anywhere; }
  .dgc-stage-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 6px; }

  .dgc-player-controls { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; }
  .dgc-control-group { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .dgc-focus-hint { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
  .dgc-focus-hint[data-ready="true"] { color: var(--dsw-alias-state-success-primary); }
  .dgc-autosave-alert {
    display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
    padding: 8px 10px; border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, var(--dsw-alias-border-l2));
    border-radius: 10px; background: var(--dsw-alias-bg-layer-1);
    color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px;
  }
  .dgc-autosave-alert .dgc-btn { min-height: 28px; padding: 0 9px; font-size: 12px; color: var(--dsw-alias-state-error-primary); }
  .dgc-keys { border-top: 0.5px solid var(--dsw-alias-border-l1); padding-top: 8px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
  .dgc-keys summary { width: fit-content; cursor: pointer; user-select: none; color: var(--dsw-alias-label-secondary); }
  .dgc-keys-body { padding-top: 8px; }
  .dgc-keys-list { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0; padding: 0; list-style: none; }
  .dgc-keys-list li { display: inline-flex; align-items: center; gap: 4px; }
  .dgc-keys kbd {
    display: inline-block; padding: 0 5px; border: 0.5px solid var(--dsw-alias-border-l2); border-bottom-width: 1.5px;
    border-radius: 5px; background: var(--dsw-alias-bg-layer-1);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; line-height: 16px;
    color: var(--dsw-alias-label-primary);
  }
  .dgc-keys-name { color: var(--dsw-alias-label-secondary); }
  .dgc-keys-note { margin: 8px 0 0; font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); }

  .dgc-modal-layer {
    position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
    padding: 20px; background: color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent);
    backdrop-filter: blur(3px);
  }
  .dgc-dialog {
    width: min(860px, 100%); max-height: calc(100vh - 40px); overflow: auto;
    padding: 18px 20px 20px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 16px;
    background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
    box-shadow: 0 18px 50px rgba(0,0,0,0.24); outline: none;
  }
  .dgc-dialog-small { width: min(440px, 100%); }
  .dgc-dialog-catalog { width: min(700px, 100%); }
  .dgc-catalog-list { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
  .dgc-catalog-item {
    padding: 12px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 12px;
    background: var(--dsw-alias-bg-base);
  }
  .dgc-catalog-item-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 10px; }
  .dgc-catalog-item-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 500; }
  .dgc-catalog-desc { margin: 6px 0 0; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-primary); }
  .dgc-catalog-meta {
    display: flex; flex-wrap: wrap; gap: 4px 12px; margin: 6px 0 0;
    font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary);
  }
  .dgc-catalog-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; font-size: 12px; line-height: 18px; }
  .dgc-catalog-links a { color: var(--dsw-alias-brand-primary); text-underline-offset: 2px; }
  .dgc-catalog-actions { display: flex; justify-content: flex-end; margin-top: 10px; }
  .dgc-catalog-note { margin: 14px 0 0; font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); }
  .dgc-dialog-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
  .dgc-dialog-title { margin: 0; font-size: 17px; line-height: 24px; font-weight: 500; }
  .dgc-dialog-actions { display: flex; justify-content: flex-end; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .dgc-slots-loading { display: flex; align-items: center; gap: 8px; padding: 18px 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
  .dgc-saves-empty { padding: 6px 0 0; }
  .dgc-slots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 14px; }
  .dgc-slot {
    display: flex; flex-direction: column; gap: 7px; min-width: 0; padding: 10px;
    border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 12px;
    background: var(--dsw-alias-bg-base);
  }
  .dgc-slot-thumb {
    display: flex; align-items: center; justify-content: center; aspect-ratio: 16 / 9; overflow: hidden;
    border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 8px;
    background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary);
    font-size: 11px; line-height: 16px; text-align: center;
  }
  .dgc-slot-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; }
  .dgc-slot-title { font-size: 13px; line-height: 18px; font-weight: 500; }
  .dgc-slot-time { margin: -4px 0 0; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
  .dgc-slot-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: auto; }
  .dgc-slot-actions .dgc-btn { min-height: 29px; padding: 0 9px; font-size: 12px; }
  .dgc-slot-actions .dgc-btn-primary { flex: 1 1 auto; }
  .dgc-slot-confirm {
    display: flex; flex-direction: column; gap: 6px; padding: 7px; border-radius: 8px;
    background: var(--dsw-alias-bg-layer-2); margin-top: auto;
  }
  .dgc-slot-confirm-label { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
  .dgc-slot-confirm-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
  .dgc-slot-confirm-actions .dgc-btn { min-height: 27px; padding: 0 8px; font-size: 11px; }

  .dgc-player:fullscreen {
    width: 100vw; height: 100vh; overflow: auto; background: var(--dsw-alias-bg-base);
  }
  .dgc-player:fullscreen .dgc-player-inner {
    height: 100%; max-width: none; padding: 16px clamp(14px, 3vw, 34px) 18px; gap: 10px;
  }
  .dgc-player:fullscreen .dgc-player-head { flex: none; }
  .dgc-player:fullscreen .dgc-stage { flex: none; max-width: min(100%, calc((100dvh - 175px) * var(--dgc-stage-ratio, 1.333333))); }
  .dgc-player:fullscreen .dgc-keys { display: none; }
  .dgc-player:fullscreen .dgc-player-controls { flex: none; }

  @container dgcpage (max-width: 760px) {
    .dgc-title { font-size: 22px; line-height: 30px; }
    .dgc-hero { flex-direction: column; align-items: stretch; }
    .dgc-hero-actions { justify-content: flex-start; }
    .dgc-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
  }
  @container dgcpage (max-width: 500px) {
    .dgc-empty { padding: 20px 14px; }
    .dgc-empty-actions { width: 100%; }
    .dgc-empty-actions .dgc-btn { flex: 1 1 180px; }
    .dgc-player-head { align-items: flex-start; }
    .dgc-player-controls { align-items: flex-start; flex-direction: column; }
  }
  @media (max-width: 760px) {
    .dgc-slots { grid-template-columns: 1fr; }
    .dgc-modal-layer { padding: 12px; }
    .dgc-dialog { max-height: calc(100dvh - 24px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .dgc-spinner { animation-duration: 3s; }
    .dgc-progress-fill, .dgc-card { transition: none; }
  }
`
