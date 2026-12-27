# Third-party notices

This plugin's own interface and storage code is part of the local bundle.
It redistributes the following third-party components.

## Nostalgist.js

- Version: 0.23.0
- License: MIT (see `Nostalgist-MIT.txt`)
- Source: https://github.com/arianrhodsandlot/nostalgist
- Usage: bundled into `client.js` as the browser-side RetroArch launcher.

## RetroArch Emscripten cores

The following `*_libretro.js` and `*_libretro.wasm` pairs are copied from
the archives at tag `v1.22.2` of
[arianrhodsandlot/retroarch-emscripten-build](https://github.com/arianrhodsandlot/retroarch-emscripten-build/tree/v1.22.2/retroarch).
The build wrapper is distributed under GPL-3.0 (see
`RetroArch-GPL-3.0.txt`). The corresponding source is available from the
linked repositories.

| Core | Upstream source | License file in this bundle |
| --- | --- | --- |
| snes9x | https://github.com/libretro/snes9x | `Snes9x.txt` (Snes9x license) |
| FCEUmm | https://github.com/libretro/libretro-fceumm | `FCEUmm-GPL-2.0.txt` (GPL-2.0) |
| mGBA | https://github.com/libretro/mgba | `mGBA-MPL-2.0.txt` (MPL-2.0) |
| Gambatte | https://github.com/libretro/gambatte-libretro | `Gambatte-GPL-2.0.txt` (GPL-2.0) |
| Genesis Plus GX (MD, SMS, GG) | https://github.com/libretro/Genesis-Plus-GX | `Genesis-Plus-GX.txt` (Genesis Plus GX license) |
| PCSX-ReARMed (PS1) | https://github.com/libretro/pcsx_rearmed | `PCSX-ReARMed-GPL-2.0.txt` (GPL-2.0) |

## EmulatorJS-format N64 and DS cores

`mupen64plus_next_libretro.js/.wasm` and `desmume2015_libretro.js/.wasm` were
extracted from `@emulatorjs/core-mupen64plus_next` and
`@emulatorjs/core-desmume2015` version 4.2.3. Their JavaScript wrappers were
minimally adapted to expose the Emscripten runtime to Nostalgist (the
`getEmscripten` export plus AL/Browser/JSEvents/exit references); the WASM
kernels are unmodified. The corresponding source is at:

- https://github.com/EmulatorJS/mupen64plus-libretro-nx (GPL-2.0)
- https://github.com/EmulatorJS/desmume2015 (GPL-2.0)
- https://github.com/EmulatorJS/EmulatorJS (GPL-3.0)

See `Mupen64Plus-Next-GPL-2.0.txt`, `DeSmuME-GPL-2.0.txt` and
`EmulatorJS-GPL-3.0.txt`.

## PS1 firmware

The plugin bundles the MIT-licensed **OpenBIOS** replacement firmware
(`../system/openbios.bin`) from the
[beetle-psx-libretro OpenBIOS directory](https://github.com/libretro/beetle-psx-libretro/tree/master/deps/openbios),
which comes from the [PCSX-Redux OpenBIOS project](https://github.com/pcsx-redux/nugget).
It is not a Sony PlayStation BIOS dump. License: `OpenBIOS-MIT.txt`.

## Bundled sample and catalog games

- **Baby Beatdown**, a homebrew SNES fighting game by Brandon Dacrib and
  contributors: https://github.com/brandon-dacrib/baby-beatdown
  The ROM is redistributed under GPL-3.0. See
  `../samples/LICENSE-baby-beatdown.txt` and
  `../samples/README-baby-beatdown.md`.
- **PS1 DVD Logo Demo** by Alex Free, a small PS1 homebrew disc demo:
  https://github.com/alex-free/ps1-dvd-logo-demo. Redistributed under
  BSD-3-Clause; see `../samples/ps1-dvd-logo/LICENSE.txt`.
- The optional downloadable catalog lists **Sblobber 64** (MIT,
  https://github.com/vrgl117-games/sblobber64) and **Blimp Chicken**
  (CC0-1.0, https://github.com/My-name-is-TJ/blimp-chicken-ds), plus the
  PS1 demo above. Their license texts are in `catalog/`.

No commercial games or proprietary console BIOS files are bundled. User-
imported ROMs are never served by the Host plugin and are stored only in the
browser's IndexedDB. The Host downloads only the URLs whitelisted in
`catalog.json`; it is not a general ROM downloader or search engine.
