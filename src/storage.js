/**
 * Browser-local persistence for the game room.
 *
 * - `games` holds small metadata only.
 * - `roms` holds the user's ROM bytes, addressed by game id.
 * - `saves` holds SRAM, manual save states and auto-resume states. The
 *   small cover screenshot is kept on the game metadata record.
 *
 * Nothing in this module sends data anywhere.
 */

const DB_NAME = 'dsh-game-center'
const DB_VERSION = 1
const GAMES = 'games'
const ROMS = 'roms'
const SAVES = 'saves'

let dbPromise = null

function openDatabase() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser context'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(GAMES)) {
        db.createObjectStore(GAMES, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(ROMS)) {
        db.createObjectStore(ROMS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(SAVES)) {
        const saves = db.createObjectStore(SAVES, { keyPath: 'key' })
        saves.createIndex('gameId', 'gameId', { unique: false })
      }
    }
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => {
        db.close()
        dbPromise = null
      }
      resolve(db)
    }
    request.onerror = () => reject(request.error || new Error('Could not open the local game library'))
  }).catch((error) => {
    dbPromise = null
    throw error
  })
  return dbPromise
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('IndexedDB request failed'))
  })
}

/**
 * Run a body inside a transaction and resolve after that transaction commits.
 * The body must only await IndexedDB requests made from the supplied tx; that
 * keeps the transaction active through all of its reads and writes.
 */
function withTransaction(storeNames, mode, body) {
  return openDatabase().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(storeNames, mode)
    let result
    let settled = false
    tx.oncomplete = () => {
      if (!settled) {
        settled = true
        resolve(result)
      }
    }
    tx.onerror = () => {
      if (!settled) {
        settled = true
        reject(tx.error || new Error('IndexedDB transaction failed'))
      }
    }
    tx.onabort = () => {
      if (!settled) {
        settled = true
        reject(tx.error || new Error('IndexedDB transaction was aborted'))
      }
    }
    Promise.resolve()
      .then(() => body(tx))
      .then((value) => {
        result = value
      }, (error) => {
        try { tx.abort() } catch { /* transaction may already be inactive */ }
        if (!settled) {
          settled = true
          reject(error)
        }
      })
  }))
}

function saveKey(gameId, kind, slot) {
  if (kind === 'state') return `state:${gameId}:${slot}`
  return `${kind}:${gameId}`
}

export function newGameId() {
  try {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
      return `game:${globalThis.crypto.randomUUID()}`
    }
  } catch { /* fall back below */ }
  return `game:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export async function listGames() {
  const rows = await withTransaction([GAMES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(GAMES).getAll())
  ))
  return rows.sort((a, b) => (b.lastPlayedAt ?? b.addedAt) - (a.lastPlayedAt ?? a.addedAt))
}

export async function getGame(gameId) {
  return withTransaction([GAMES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(GAMES).get(gameId))
  ))
}

export async function getRom(gameId) {
  return withTransaction([ROMS], 'readonly', async (tx) => (
    requestResult(tx.objectStore(ROMS).get(gameId))
  ))
}

export async function addGame(game, romBytes) {
  return withTransaction([GAMES, ROMS], 'readwrite', (tx) => {
    tx.objectStore(GAMES).put(game)
    tx.objectStore(ROMS).put({ id: game.id, data: romBytes })
    return true
  })
}

/**
 * Store a multi-file game (for example a PS1 .cue + .bin pair) under one
 * game id. The cue file must come first so the emulator boots from it.
 */
export async function addGameFiles(game, files) {
  return withTransaction([GAMES, ROMS], 'readwrite', (tx) => {
    tx.objectStore(GAMES).put(game)
    tx.objectStore(ROMS).put({ id: game.id, files })
    return true
  })
}

export async function markGamePlayed(gameId, at = Date.now()) {
  return withTransaction([GAMES], 'readwrite', async (tx) => {
    const store = tx.objectStore(GAMES)
    const game = await requestResult(store.get(gameId))
    if (!game) return null
    const updated = { ...game, lastPlayedAt: at }
    store.put(updated)
    return updated
  })
}

export async function setGameCover(gameId, cover) {
  return withTransaction([GAMES], 'readwrite', async (tx) => {
    const store = tx.objectStore(GAMES)
    const game = await requestResult(store.get(gameId))
    if (!game) return null
    const updated = { ...game, cover }
    store.put(updated)
    return updated
  })
}

export async function deleteGame(gameId) {
  return withTransaction([GAMES, ROMS, SAVES], 'readwrite', async (tx) => {
    tx.objectStore(GAMES).delete(gameId)
    tx.objectStore(ROMS).delete(gameId)
    const saves = tx.objectStore(SAVES)
    const keys = await requestResult(saves.index('gameId').getAllKeys(IDBKeyRange.only(gameId)))
    for (const key of keys) saves.delete(key)
    return true
  })
}

export async function getSram(gameId) {
  return withTransaction([SAVES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(SAVES).get(saveKey(gameId, 'sram')))
  ))
}

export async function putSram(gameId, data) {
  return withTransaction([SAVES], 'readwrite', (tx) => {
    tx.objectStore(SAVES).put({
      key: saveKey(gameId, 'sram'),
      gameId,
      kind: 'sram',
      data,
      updatedAt: Date.now(),
    })
    return true
  })
}

export async function getAutoState(gameId) {
  return withTransaction([SAVES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(SAVES).get(saveKey(gameId, 'auto')))
  ))
}

export async function putAutoState(gameId, data, thumbnail) {
  return withTransaction([SAVES], 'readwrite', (tx) => {
    tx.objectStore(SAVES).put({
      key: saveKey(gameId, 'auto'),
      gameId,
      kind: 'auto',
      data,
      thumbnail: thumbnail ?? null,
      updatedAt: Date.now(),
    })
    return true
  })
}

export async function deleteAutoState(gameId) {
  return withTransaction([SAVES], 'readwrite', (tx) => {
    tx.objectStore(SAVES).delete(saveKey(gameId, 'auto'))
    return true
  })
}

export async function listAutoGameIds() {
  const keys = await withTransaction([SAVES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(SAVES).getAllKeys())
  ))
  const ids = []
  for (const key of keys) {
    if (typeof key === 'string' && key.startsWith('auto:')) ids.push(key.slice(5))
  }
  return ids
}

export async function listManualStates(gameId) {
  const rows = await withTransaction([SAVES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(SAVES).index('gameId').getAll(IDBKeyRange.only(gameId)))
  ))
  return rows
    .filter((row) => row.kind === 'state')
    .sort((a, b) => a.slot - b.slot)
}

export async function getManualState(gameId, slot) {
  return withTransaction([SAVES], 'readonly', async (tx) => (
    requestResult(tx.objectStore(SAVES).get(saveKey(gameId, 'state', slot)))
  ))
}

export async function putManualState(gameId, slot, data, thumbnail) {
  return withTransaction([SAVES], 'readwrite', (tx) => {
    tx.objectStore(SAVES).put({
      key: saveKey(gameId, 'state', slot),
      gameId,
      kind: 'state',
      slot,
      data,
      thumbnail: thumbnail ?? null,
      updatedAt: Date.now(),
    })
    return true
  })
}

export async function deleteManualState(gameId, slot) {
  return withTransaction([SAVES], 'readwrite', (tx) => {
    tx.objectStore(SAVES).delete(saveKey(gameId, 'state', slot))
    return true
  })
}
