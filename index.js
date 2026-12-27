import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const inject = ['webServer']

const ASSET_PREFIX = '/dsh-game-center/assets/'
const ASSET_ROUTE = '/dsh-game-center/assets'
const CATALOG_ROUTE = '/dsh-game-center/catalog/'
const CATALOG_ROOT_ROUTE = '/dsh-game-center/catalog'
const ASSET_ROOT = resolve(fileURLToPath(new URL('./assets/', import.meta.url)))
const CATALOG_FILE = resolve(fileURLToPath(new URL('./catalog.json', import.meta.url)))
const ALLOWED_DIRECTORIES = new Set(['cores', 'licenses', 'samples', 'system'])
const CATALOG_MAX_BYTES = 256 * 1024 * 1024

const MIME_TYPES = {
  '.js': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.sfc': 'application/octet-stream',
  '.smc': 'application/octet-stream',
}

function plainText(status, message) {
  return new Response(message, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}

function jsonResponse(response, status, value) {
  const body = JSON.stringify(value)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  response.end(body)
}

async function loadCatalog() {
  const catalog = JSON.parse(await readFile(CATALOG_FILE, 'utf8'))
  if (!catalog || !Array.isArray(catalog.entries)) throw new Error('catalog.json does not contain entries')
  return catalog
}

async function readUpstreamFile(url) {
  const target = new URL(url)
  if (target.protocol !== 'https:') throw new Error('Only HTTPS catalog downloads are allowed')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 60_000)
  try {
    const upstream = await fetch(target, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'dsh-game-center/1.1', accept: '*/*' },
    })
    if (!upstream.ok) throw new Error(`The upstream server returned HTTP ${upstream.status}`)
    const declaredSize = Number(upstream.headers.get('content-length') || 0)
    if (declaredSize > CATALOG_MAX_BYTES) throw new Error('The download is too large')
    const bytes = Buffer.from(await upstream.arrayBuffer())
    if (bytes.length > CATALOG_MAX_BYTES) throw new Error('The download is too large')
    return {
      bytes,
      contentType: upstream.headers.get('content-type') || 'application/octet-stream',
    }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The catalog is a deliberately small allow-list of freely redistributable
 * homebrew ROMs. The Host only downloads URLs listed in catalog.json; it is
 * not a general URL downloader, and it forwards no DSH cookies upstream.
 */
async function serveCatalog(request, response) {
  if (request.method !== 'GET') {
    response.writeHead(405, { allow: 'GET', 'content-type': 'text/plain; charset=utf-8' })
    response.end('Method Not Allowed')
    return
  }
  let pathname
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname) } catch {
    jsonResponse(response, 400, { error: 'Bad request' })
    return
  }
  let catalog
  try { catalog = await loadCatalog() } catch (error) {
    console.error('[dsh-game-center] Could not read catalog.json', error)
    jsonResponse(response, 500, { error: 'The ROM catalog could not be read' })
    return
  }
  if (pathname === CATALOG_ROOT_ROUTE) {
    jsonResponse(response, 200, catalog)
    return
  }
  const rest = pathname.slice(CATALOG_ROUTE.length)
  const parts = rest.split('/')
  if (parts.length !== 2 || !/^\d+$/.test(parts[1])) {
    jsonResponse(response, 404, { error: 'Not found' })
    return
  }
  const entry = catalog.entries.find((item) => item.id === parts[0])
  const file = entry && Array.isArray(entry.files) ? entry.files[Number(parts[1])] : null
  if (!file || !file.url || file.asset) {
    jsonResponse(response, 404, { error: 'Not found' })
    return
  }
  try {
    const { bytes, contentType } = await readUpstreamFile(file.url)
    response.writeHead(200, {
      'content-type': contentType,
      'content-length': bytes.length,
      'cache-control': 'public, max-age=900',
      'x-content-type-options': 'nosniff',
    })
    response.end(bytes)
  } catch (error) {
    console.error('[dsh-game-center] Catalog download failed', error)
    jsonResponse(response, 502, { error: 'The ROM download failed' })
  }
}

/**
 * Serve only the bundle's own emulator and license assets. User ROMs never
 * reach the Host: they stay in the Web page's IndexedDB.
 */
async function serveAsset(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' },
    })
  }

  let relativePath
  try {
    relativePath = decodeURIComponent(new URL(request.url).pathname.slice(ASSET_PREFIX.length))
  } catch {
    return plainText(400, 'Bad request')
  }

  const segments = relativePath.split('/')
  if (
    relativePath === ''
    || segments.length < 2
    || !ALLOWED_DIRECTORIES.has(segments[0])
    || segments.some((segment) => segment === '' || segment === '.' || segment === '..' || segment.includes('\\'))
    || !/^[A-Za-z0-9._/-]+$/.test(relativePath)
  ) {
    return plainText(404, 'Not found')
  }

  const filePath = resolve(ASSET_ROOT, relativePath)
  if (filePath !== ASSET_ROOT && !filePath.startsWith(ASSET_ROOT + sep)) {
    return plainText(404, 'Not found')
  }

  let bytes
  try {
    bytes = await readFile(filePath)
  } catch (error) {
    if (error && typeof error === 'object' && error.code === 'ENOENT') return plainText(404, 'Not found')
    console.error('[dsh-game-center] Failed to read an asset', error)
    return plainText(500, 'Asset could not be read')
  }

  return new Response(request.method === 'HEAD' ? null : bytes, {
    status: 200,
    headers: {
      'content-type': MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
      'content-length': String(bytes.length),
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
      'cross-origin-resource-policy': 'same-origin',
    },
  })
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ASSET_ROUTE,
    auth: 'required',
    resource: serveAsset,
  }), 'dsh-game-center: bundled core and sample assets')
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: CATALOG_ROOT_ROUTE,
    auth: 'required',
    handler: serveCatalog,
  }), 'dsh-game-center: curated free-ROM catalog')
}
