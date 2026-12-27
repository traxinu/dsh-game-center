import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const packageName = '@traxinu/dsh-game-center'

test('package manifest identifies the public bundle', () => {
  assert.equal(pkg.name, packageName)
  assert.equal(pkg.version, '1.1.3')
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.ok(pkg.dsh?.client?.inject?.includes('@deepseek-ai/dsh-client-ui-sidebar'))
})

test('host entry exports the plugin and bundled license notices exist', async () => {
  const host = await import('../index.js')
  assert.deepEqual(host.inject, ['webServer'])
  assert.equal(typeof host.apply, 'function')

  const notice = readFileSync(path.join(root, 'assets/licenses/NOTICE.md'), 'utf8')
  for (const name of ['Nostalgist.js', 'RetroArch', 'OpenBIOS', 'Baby Beatdown', 'PS1 DVD Logo Demo']) {
    assert.ok(notice.includes(name), `NOTICE.md must mention ${name}`)
  }
  for (const file of ['Nostalgist-MIT.txt', 'Snes9x.txt', 'mGBA-MPL-2.0.txt', 'OpenBIOS-MIT.txt', 'RetroArch-GPL-3.0.txt']) {
    assert.ok(existsSync(path.join(root, 'assets/licenses', file)), `missing ${file}`)
  }
})

test('bundle client registers under the public package name', async () => {
  let definition
  globalThis.window = {
    __ModuleLoader__: { load(value) { definition = value } },
  }
  await import('../client.js')
  assert.equal(definition.id, packageName)
  const React = {
    createElement() { return null }, Fragment: 'fragment', useCallback() {}, useEffect() {},
    useRef() {}, useState() {},
  }
  const plugin = definition.factory(name => {
    if (name === 'react') return React
    throw new Error(`unexpected client dependency: ${name}`)
  })
  assert.deepEqual(plugin.inject, ['slots', 'locale'])
  assert.equal(typeof plugin.apply, 'function')
})

test('curated catalog only uses HTTPS and its bundled sample files have the declared sizes', () => {
  const catalog = JSON.parse(readFileSync(path.join(root, 'catalog.json'), 'utf8'))
  assert.ok(Array.isArray(catalog.entries) && catalog.entries.length > 0)
  for (const entry of catalog.entries) {
    assert.ok(entry.id && entry.title && entry.license && entry.sourceUrl)
    for (const file of entry.files) {
      if (file.asset) {
        const asset = path.join(root, 'assets', file.asset)
        assert.ok(existsSync(asset), `missing bundled sample ${file.asset}`)
        assert.equal(statSync(asset).size, file.size, `size mismatch for ${file.asset}`)
      } else {
        assert.match(file.url, /^https:\/\//)
      }
    }
  }
})
