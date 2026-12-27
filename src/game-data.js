/**
 * Systems and their bundled libretro cores.
 *
 * `aspect` is the presentation aspect ratio of the console's frame. The
 * canvas itself is still rendered by RetroArch; this only sizes its frame.
 */
export const SYSTEMS = Object.freeze({
  snes: {
    id: 'snes',
    label: 'SFC / SNES',
    mark: 'SFC',
    core: 'snes9x',
    extensions: ['sfc', 'smc', 'fig', 'swc'],
    aspect: '4 / 3',
    ratio: 4 / 3,
    colors: ['#5367ee', '#9f55d7'],
  },
  nes: {
    id: 'nes',
    label: 'FC / NES',
    mark: 'FC',
    core: 'fceumm',
    extensions: ['nes', 'unf'],
    aspect: '4 / 3',
    ratio: 4 / 3,
    colors: ['#d94f5c', '#ee8b45'],
  },
  gba: {
    id: 'gba',
    label: 'GBA',
    mark: 'GBA',
    core: 'mgba',
    extensions: ['gba'],
    aspect: '3 / 2',
    ratio: 3 / 2,
    colors: ['#5654d9', '#429fd5'],
  },
  gb: {
    id: 'gb',
    label: 'GB / GBC',
    mark: 'GB',
    core: 'gambatte',
    extensions: ['gb', 'gbc', 'dmg'],
    aspect: '10 / 9',
    ratio: 10 / 9,
    colors: ['#5b7745', '#9ca753'],
  },
  md: {
    id: 'md',
    label: 'MD / Genesis',
    mark: 'MD',
    core: 'genesis_plus_gx',
    extensions: ['md', 'gen', 'smd', 'bin'],
    aspect: '4 / 3',
    ratio: 4 / 3,
    colors: ['#167a88', '#3850b3'],
  },
  psx: {
    id: 'psx',
    label: 'PS1 / PlayStation',
    mark: 'PS1',
    core: 'pcsx_rearmed',
    extensions: ['cue', 'chd', 'iso', 'pbp', 'img'],
    aspect: '4 / 3',
    ratio: 4 / 3,
    colors: ['#5962d8', '#3d4499'],
  },
  n64: {
    id: 'n64',
    label: 'N64 / Nintendo 64',
    mark: 'N64',
    core: 'mupen64plus_next',
    extensions: ['z64', 'n64', 'v64'],
    aspect: '4 / 3',
    ratio: 4 / 3,
    colors: ['#5e3bb2', '#2c76c9'],
    modernState: true,
  },
  nds: {
    id: 'nds',
    label: 'NDS / Nintendo DS',
    mark: 'NDS',
    core: 'desmume2015',
    extensions: ['nds'],
    aspect: '2 / 3',
    ratio: 2 / 3,
    colors: ['#7b849e', '#2c6cc9'],
    modernState: true,
  },
  sms: {
    id: 'sms',
    label: 'SMS / Master System',
    mark: 'SMS',
    core: 'genesis_plus_gx',
    extensions: ['sms'],
    aspect: '4 / 3',
    ratio: 4 / 3,
    colors: ['#b53c52', '#e4a044'],
  },
  gg: {
    id: 'gg',
    label: 'GG / Game Gear',
    mark: 'GG',
    core: 'genesis_plus_gx',
    extensions: ['gg'],
    aspect: '10 / 9',
    ratio: 10 / 9,
    colors: ['#2d6d8a', '#7a56c0'],
  },
})

export const SYSTEM_LIST = Object.freeze(Object.values(SYSTEMS))

const EXTENSION_TO_SYSTEM = new Map()
for (const system of SYSTEM_LIST) {
  for (const extension of system.extensions) EXTENSION_TO_SYSTEM.set(extension, system.id)
}

// Optical-disc images are much larger than cartridge ROMs. 512 MB covers
// common PS1 and NDS images without letting a single accidental selection
// exhaust the page's memory outright.
export const MAX_ROM_BYTES = 512 * 1024 * 1024
export const ACCEPTED_EXTENSIONS = [...EXTENSION_TO_SYSTEM.keys()].map((extension) => `.${extension}`)
export const FILE_INPUT_ACCEPT = ACCEPTED_EXTENSIONS.join(',')

export function extensionOf(fileName) {
  const dot = fileName.lastIndexOf('.')
  return dot < 0 ? '' : fileName.slice(dot + 1).toLowerCase()
}

export function detectSystem(fileName) {
  const id = EXTENSION_TO_SYSTEM.get(extensionOf(fileName))
  return id ? SYSTEMS[id] : null
}

/**
 * A raw PlayStation disc dump is still a .bin, which collides with Mega Drive
 * ROMs. Inspect the ISO-9660 primary volume descriptor inside the first
 * sector(s) of the image so files such as "霸王的大陆.bin" are classified as
 * PS1 instead of opening them with the Genesis core.
 *
 * `bytes` only needs to contain the first ~1 MB of the image. Returns
 * `{ kind: 'raw' | 'iso', mode: 'MODE2/2352' | 'MODE1/2352' | 'MODE1/2048' }`
 * or null when this is not a PlayStation disc image.
 */
export function detectPlayStationImage(bytes, totalSize = bytes.byteLength) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  const textAt = (offset, text) => {
    if (offset < 0 || offset + text.length > view.length) return false
    for (let i = 0; i < text.length; i += 1) {
      if (view[offset + i] !== text.charCodeAt(i)) return false
    }
    return true
  }

  const rawDataOffset = 16 * 2352 + 24
  if (
    totalSize % 2352 === 0
    && view[15] !== undefined
    && textAt(rawDataOffset + 1, 'CD001')
    && textAt(rawDataOffset + 8, 'PLAYSTATION')
  ) {
    return { kind: 'raw', mode: view[15] === 1 ? 'MODE1/2352' : 'MODE2/2352' }
  }

  const isoDataOffset = 16 * 2048
  if (
    totalSize % 2048 === 0
    && textAt(isoDataOffset + 1, 'CD001')
    && textAt(isoDataOffset + 8, 'PLAYSTATION')
  ) {
    return { kind: 'iso', mode: 'MODE1/2048' }
  }

  return null
}

export function systemOf(game) {
  return SYSTEMS[game.system] ?? null
}

/** Display-only keyboard legend. Keys match the RetroArch config built below. */
export const CONTROLS = Object.freeze({
  snes: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlB' },
    { keys: ['X'], nameKey: 'controlA' },
    { keys: ['A'], nameKey: 'controlY' },
    { keys: ['S'], nameKey: 'controlX' },
    { keys: ['Q'], nameKey: 'controlL' },
    { keys: ['W'], nameKey: 'controlR' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  nes: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlB' },
    { keys: ['X'], nameKey: 'controlA' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  gba: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlB' },
    { keys: ['X'], nameKey: 'controlA' },
    { keys: ['Q'], nameKey: 'controlL' },
    { keys: ['W'], nameKey: 'controlR' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  gb: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlB' },
    { keys: ['X'], nameKey: 'controlA' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  md: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['A'], nameKey: 'controlMdA' },
    { keys: ['Z'], nameKey: 'controlMdB' },
    { keys: ['X'], nameKey: 'controlMdC' },
    { keys: ['S'], nameKey: 'controlMdY' },
    { keys: ['Q'], nameKey: 'controlMdX' },
    { keys: ['W'], nameKey: 'controlMdZ' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  psx: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['X'], nameKey: 'controlCross' },
    { keys: ['Z'], nameKey: 'controlCircle' },
    { keys: ['S'], nameKey: 'controlSquare' },
    { keys: ['A'], nameKey: 'controlTriangle' },
    { keys: ['Q'], nameKey: 'controlL1' },
    { keys: ['W'], nameKey: 'controlR1' },
    { keys: ['E'], nameKey: 'controlL2' },
    { keys: ['C'], nameKey: 'controlR2' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  n64: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlStick' },
    { keys: ['Z'], nameKey: 'controlN64A' },
    { keys: ['A'], nameKey: 'controlN64B' },
    { keys: ['E'], nameKey: 'controlN64Z' },
    { keys: ['Q'], nameKey: 'controlL' },
    { keys: ['W'], nameKey: 'controlR' },
    { keys: ['I'], nameKey: 'controlCUp' },
    { keys: ['K'], nameKey: 'controlCDown' },
    { keys: ['J'], nameKey: 'controlCLeft' },
    { keys: ['L'], nameKey: 'controlCRight' },
    { keys: ['Enter'], nameKey: 'controlStart' },
  ],
  nds: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlB' },
    { keys: ['X'], nameKey: 'controlA' },
    { keys: ['Q'], nameKey: 'controlL' },
    { keys: ['W'], nameKey: 'controlR' },
    { keys: ['Enter'], nameKey: 'controlStart' },
    { keys: ['Right Shift'], nameKey: 'controlSelect' },
  ],
  sms: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlButton1' },
    { keys: ['X'], nameKey: 'controlButton2' },
    { keys: ['Enter'], nameKey: 'controlStart' },
  ],
  gg: [
    { keys: ['↑', '↓', '←', '→'], nameKey: 'controlDpad' },
    { keys: ['Z'], nameKey: 'controlButton1' },
    { keys: ['X'], nameKey: 'controlButton2' },
    { keys: ['Enter'], nameKey: 'controlStart' },
  ],
})

export const SAMPLE_GAME = Object.freeze({
  id: 'sample:baby-beatdown',
  name: 'Baby Beatdown',
  fileName: 'baby-beatdown.sfc',
  system: 'snes',
  sample: true,
  sourceUrl: 'https://github.com/brandon-dacrib/baby-beatdown',
  license: 'GPL-3.0',
})
