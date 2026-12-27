(() => {
  // node_modules/nostalgist/dist/nostalgist.js
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i2 = 0, n = keys.length, key; i2 < n; i2++) {
      key = keys[i2];
      if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
        get: ((k) => from[k]).bind(null, key),
        enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
      });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
    value: mod,
    enumerable: true
  }) : target, mod));
  var systemCoreMap = {
    gb: "mgba",
    gba: "mgba",
    gbc: "mgba",
    megadrive: "genesis_plus_gx",
    nes: "fceumm",
    snes: "snes9x"
  };
  var require_ini = /* @__PURE__ */ __commonJSMin(((exports, module) => {
    const { hasOwnProperty } = Object.prototype;
    const encode = (obj, opt = {}) => {
      if (typeof opt === "string") opt = { section: opt };
      opt.align = opt.align === true;
      opt.newline = opt.newline === true;
      opt.sort = opt.sort === true;
      opt.whitespace = opt.whitespace === true || opt.align === true;
      opt.platform = opt.platform || typeof process !== "undefined" && process.platform;
      opt.bracketedArray = opt.bracketedArray !== false;
      const eol = opt.platform === "win32" ? "\r\n" : "\n";
      const separator = opt.whitespace ? " = " : "=";
      const children = [];
      const keys = opt.sort ? Object.keys(obj).sort() : Object.keys(obj);
      let padToChars = 0;
      if (opt.align) padToChars = safe(keys.filter((k) => obj[k] === null || Array.isArray(obj[k]) || typeof obj[k] !== "object").map((k) => Array.isArray(obj[k]) ? `${k}[]` : k).concat([""]).reduce((a, b) => safe(a).length >= safe(b).length ? a : b)).length;
      let out = "";
      const arraySuffix = opt.bracketedArray ? "[]" : "";
      for (const k of keys) {
        const val = obj[k];
        if (val && Array.isArray(val)) for (const item of val) out += safe(`${k}${arraySuffix}`).padEnd(padToChars, " ") + separator + safe(item) + eol;
        else if (val && typeof val === "object") children.push(k);
        else out += safe(k).padEnd(padToChars, " ") + separator + safe(val) + eol;
      }
      if (opt.section && out.length) out = "[" + safe(opt.section) + "]" + (opt.newline ? eol + eol : eol) + out;
      for (const k of children) {
        const nk = splitSections(k, ".").join("\\.");
        const section = (opt.section ? opt.section + "." : "") + nk;
        const child = encode(obj[k], {
          ...opt,
          section
        });
        if (out.length && child.length) out += eol;
        out += child;
      }
      return out;
    };
    function splitSections(str, separator) {
      var lastMatchIndex = 0;
      var lastSeparatorIndex = 0;
      var nextIndex = 0;
      var sections = [];
      do {
        nextIndex = str.indexOf(separator, lastMatchIndex);
        if (nextIndex !== -1) {
          lastMatchIndex = nextIndex + separator.length;
          if (nextIndex > 0 && str[nextIndex - 1] === "\\") continue;
          sections.push(str.slice(lastSeparatorIndex, nextIndex));
          lastSeparatorIndex = nextIndex + separator.length;
        }
      } while (nextIndex !== -1);
      sections.push(str.slice(lastSeparatorIndex));
      return sections;
    }
    const decode = (str, opt = {}) => {
      opt.bracketedArray = opt.bracketedArray !== false;
      const out = /* @__PURE__ */ Object.create(null);
      let p = out;
      let section = null;
      const re = /^\[([^\]]*)\]\s*$|^([^=]+)(=(.*))?$/i;
      const lines = str.split(/[\r\n]+/g);
      const duplicates = {};
      for (const line of lines) {
        if (!line || line.match(/^\s*[;#]/) || line.match(/^\s*$/)) continue;
        const match = line.match(re);
        if (!match) continue;
        if (match[1] !== void 0) {
          section = unsafe(match[1]);
          if (section === "__proto__") {
            p = /* @__PURE__ */ Object.create(null);
            continue;
          }
          p = out[section] = out[section] || /* @__PURE__ */ Object.create(null);
          continue;
        }
        const keyRaw = unsafe(match[2]);
        let isArray;
        if (opt.bracketedArray) isArray = keyRaw.length > 2 && keyRaw.slice(-2) === "[]";
        else {
          duplicates[keyRaw] = (duplicates?.[keyRaw] || 0) + 1;
          isArray = duplicates[keyRaw] > 1;
        }
        const key = isArray && keyRaw.endsWith("[]") ? keyRaw.slice(0, -2) : keyRaw;
        if (key === "__proto__") continue;
        const valueRaw = match[3] ? unsafe(match[4]) : true;
        const value = valueRaw === "true" || valueRaw === "false" || valueRaw === "null" ? JSON.parse(valueRaw) : valueRaw;
        if (isArray) {
          if (!hasOwnProperty.call(p, key)) p[key] = [];
          else if (!Array.isArray(p[key])) p[key] = [p[key]];
        }
        if (Array.isArray(p[key])) p[key].push(value);
        else p[key] = value;
      }
      const remove = [];
      for (const k of Object.keys(out)) {
        if (!hasOwnProperty.call(out, k) || typeof out[k] !== "object" || Array.isArray(out[k])) continue;
        const parts = splitSections(k, ".");
        p = out;
        const l = parts.pop();
        const nl = l.replace(/\\\./g, ".");
        for (const part of parts) {
          if (part === "__proto__") continue;
          if (!hasOwnProperty.call(p, part) || typeof p[part] !== "object") p[part] = /* @__PURE__ */ Object.create(null);
          p = p[part];
        }
        if (p === out && nl === l) continue;
        p[nl] = out[k];
        remove.push(k);
      }
      for (const del of remove) delete out[del];
      return out;
    };
    const isQuoted = (val) => {
      return val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'");
    };
    const safe = (val) => {
      if (typeof val !== "string" || val.match(/[=\r\n]/) || val.match(/^\[/) || val.length > 1 && isQuoted(val) || val !== val.trim()) return JSON.stringify(val);
      return val.split(";").join("\\;").split("#").join("\\#");
    };
    const unsafe = (val) => {
      val = (val || "").trim();
      if (isQuoted(val)) {
        if (val.charAt(0) === "'") val = val.slice(1, -1);
        try {
          val = JSON.parse(val);
        } catch {
        }
      } else {
        let esc = false;
        let unesc = "";
        for (let i2 = 0, l = val.length; i2 < l; i2++) {
          const c = val.charAt(i2);
          if (esc) {
            if ("\\;#".indexOf(c) !== -1) unesc += c;
            else unesc += "\\" + c;
            esc = false;
          } else if (";#".indexOf(c) !== -1) break;
          else if (c === "\\") esc = true;
          else unesc += c;
        }
        if (esc) unesc += "\\";
        return unesc.trim();
      }
      return val;
    };
    module.exports = {
      parse: decode,
      decode,
      stringify: encode,
      encode,
      safe,
      unsafe
    };
  }));
  var require_path_browserify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
    function assertPath(path2) {
      if (typeof path2 !== "string") throw new TypeError("Path must be a string. Received " + JSON.stringify(path2));
    }
    function normalizeStringPosix(path2, allowAboveRoot) {
      var res = "";
      var lastSegmentLength = 0;
      var lastSlash = -1;
      var dots = 0;
      var code;
      for (var i2 = 0; i2 <= path2.length; ++i2) {
        if (i2 < path2.length) code = path2.charCodeAt(i2);
        else if (code === 47) break;
        else code = 47;
        if (code === 47) {
          if (lastSlash === i2 - 1 || dots === 1) {
          } else if (lastSlash !== i2 - 1 && dots === 2) {
            if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
              if (res.length > 2) {
                var lastSlashIndex = res.lastIndexOf("/");
                if (lastSlashIndex !== res.length - 1) {
                  if (lastSlashIndex === -1) {
                    res = "";
                    lastSegmentLength = 0;
                  } else {
                    res = res.slice(0, lastSlashIndex);
                    lastSegmentLength = res.length - 1 - res.lastIndexOf("/");
                  }
                  lastSlash = i2;
                  dots = 0;
                  continue;
                }
              } else if (res.length === 2 || res.length === 1) {
                res = "";
                lastSegmentLength = 0;
                lastSlash = i2;
                dots = 0;
                continue;
              }
            }
            if (allowAboveRoot) {
              if (res.length > 0) res += "/..";
              else res = "..";
              lastSegmentLength = 2;
            }
          } else {
            if (res.length > 0) res += "/" + path2.slice(lastSlash + 1, i2);
            else res = path2.slice(lastSlash + 1, i2);
            lastSegmentLength = i2 - lastSlash - 1;
          }
          lastSlash = i2;
          dots = 0;
        } else if (code === 46 && dots !== -1) ++dots;
        else dots = -1;
      }
      return res;
    }
    function _format(sep, pathObject) {
      var dir = pathObject.dir || pathObject.root;
      var base = pathObject.base || (pathObject.name || "") + (pathObject.ext || "");
      if (!dir) return base;
      if (dir === pathObject.root) return dir + base;
      return dir + sep + base;
    }
    var posix = {
      resolve: function resolve() {
        var resolvedPath = "";
        var resolvedAbsolute = false;
        var cwd;
        for (var i2 = arguments.length - 1; i2 >= -1 && !resolvedAbsolute; i2--) {
          var path2;
          if (i2 >= 0) path2 = arguments[i2];
          else {
            if (cwd === void 0) cwd = process.cwd();
            path2 = cwd;
          }
          assertPath(path2);
          if (path2.length === 0) continue;
          resolvedPath = path2 + "/" + resolvedPath;
          resolvedAbsolute = path2.charCodeAt(0) === 47;
        }
        resolvedPath = normalizeStringPosix(resolvedPath, !resolvedAbsolute);
        if (resolvedAbsolute) {
          if (resolvedPath.length > 0) return "/" + resolvedPath;
          else return "/";
        } else if (resolvedPath.length > 0) return resolvedPath;
        else return ".";
      },
      normalize: function normalize(path2) {
        assertPath(path2);
        if (path2.length === 0) return ".";
        var isAbsolute = path2.charCodeAt(0) === 47;
        var trailingSeparator = path2.charCodeAt(path2.length - 1) === 47;
        path2 = normalizeStringPosix(path2, !isAbsolute);
        if (path2.length === 0 && !isAbsolute) path2 = ".";
        if (path2.length > 0 && trailingSeparator) path2 += "/";
        if (isAbsolute) return "/" + path2;
        return path2;
      },
      isAbsolute: function isAbsolute(path2) {
        assertPath(path2);
        return path2.length > 0 && path2.charCodeAt(0) === 47;
      },
      join: function join() {
        if (arguments.length === 0) return ".";
        var joined;
        for (var i2 = 0; i2 < arguments.length; ++i2) {
          var arg = arguments[i2];
          assertPath(arg);
          if (arg.length > 0) {
            if (joined === void 0) joined = arg;
            else joined += "/" + arg;
          }
        }
        if (joined === void 0) return ".";
        return posix.normalize(joined);
      },
      relative: function relative(from, to) {
        assertPath(from);
        assertPath(to);
        if (from === to) return "";
        from = posix.resolve(from);
        to = posix.resolve(to);
        if (from === to) return "";
        var fromStart = 1;
        for (; fromStart < from.length; ++fromStart) if (from.charCodeAt(fromStart) !== 47) break;
        var fromEnd = from.length;
        var fromLen = fromEnd - fromStart;
        var toStart = 1;
        for (; toStart < to.length; ++toStart) if (to.charCodeAt(toStart) !== 47) break;
        var toLen = to.length - toStart;
        var length = fromLen < toLen ? fromLen : toLen;
        var lastCommonSep = -1;
        var i2 = 0;
        for (; i2 <= length; ++i2) {
          if (i2 === length) {
            if (toLen > length) {
              if (to.charCodeAt(toStart + i2) === 47) return to.slice(toStart + i2 + 1);
              else if (i2 === 0) return to.slice(toStart + i2);
            } else if (fromLen > length) {
              if (from.charCodeAt(fromStart + i2) === 47) lastCommonSep = i2;
              else if (i2 === 0) lastCommonSep = 0;
            }
            break;
          }
          var fromCode = from.charCodeAt(fromStart + i2);
          if (fromCode !== to.charCodeAt(toStart + i2)) break;
          else if (fromCode === 47) lastCommonSep = i2;
        }
        var out = "";
        for (i2 = fromStart + lastCommonSep + 1; i2 <= fromEnd; ++i2) if (i2 === fromEnd || from.charCodeAt(i2) === 47) {
          if (out.length === 0) out += "..";
          else out += "/..";
        }
        if (out.length > 0) return out + to.slice(toStart + lastCommonSep);
        else {
          toStart += lastCommonSep;
          if (to.charCodeAt(toStart) === 47) ++toStart;
          return to.slice(toStart);
        }
      },
      _makeLong: function _makeLong(path2) {
        return path2;
      },
      dirname: function dirname(path2) {
        assertPath(path2);
        if (path2.length === 0) return ".";
        var code = path2.charCodeAt(0);
        var hasRoot = code === 47;
        var end = -1;
        var matchedSlash = true;
        for (var i2 = path2.length - 1; i2 >= 1; --i2) {
          code = path2.charCodeAt(i2);
          if (code === 47) {
            if (!matchedSlash) {
              end = i2;
              break;
            }
          } else matchedSlash = false;
        }
        if (end === -1) return hasRoot ? "/" : ".";
        if (hasRoot && end === 1) return "//";
        return path2.slice(0, end);
      },
      basename: function basename(path2, ext) {
        if (ext !== void 0 && typeof ext !== "string") throw new TypeError('"ext" argument must be a string');
        assertPath(path2);
        var start = 0;
        var end = -1;
        var matchedSlash = true;
        var i2;
        if (ext !== void 0 && ext.length > 0 && ext.length <= path2.length) {
          if (ext.length === path2.length && ext === path2) return "";
          var extIdx = ext.length - 1;
          var firstNonSlashEnd = -1;
          for (i2 = path2.length - 1; i2 >= 0; --i2) {
            var code = path2.charCodeAt(i2);
            if (code === 47) {
              if (!matchedSlash) {
                start = i2 + 1;
                break;
              }
            } else {
              if (firstNonSlashEnd === -1) {
                matchedSlash = false;
                firstNonSlashEnd = i2 + 1;
              }
              if (extIdx >= 0) {
                if (code === ext.charCodeAt(extIdx)) {
                  if (--extIdx === -1) end = i2;
                } else {
                  extIdx = -1;
                  end = firstNonSlashEnd;
                }
              }
            }
          }
          if (start === end) end = firstNonSlashEnd;
          else if (end === -1) end = path2.length;
          return path2.slice(start, end);
        } else {
          for (i2 = path2.length - 1; i2 >= 0; --i2) if (path2.charCodeAt(i2) === 47) {
            if (!matchedSlash) {
              start = i2 + 1;
              break;
            }
          } else if (end === -1) {
            matchedSlash = false;
            end = i2 + 1;
          }
          if (end === -1) return "";
          return path2.slice(start, end);
        }
      },
      extname: function extname(path2) {
        assertPath(path2);
        var startDot = -1;
        var startPart = 0;
        var end = -1;
        var matchedSlash = true;
        var preDotState = 0;
        for (var i2 = path2.length - 1; i2 >= 0; --i2) {
          var code = path2.charCodeAt(i2);
          if (code === 47) {
            if (!matchedSlash) {
              startPart = i2 + 1;
              break;
            }
            continue;
          }
          if (end === -1) {
            matchedSlash = false;
            end = i2 + 1;
          }
          if (code === 46) {
            if (startDot === -1) startDot = i2;
            else if (preDotState !== 1) preDotState = 1;
          } else if (startDot !== -1) preDotState = -1;
        }
        if (startDot === -1 || end === -1 || preDotState === 0 || preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) return "";
        return path2.slice(startDot, end);
      },
      format: function format(pathObject) {
        if (pathObject === null || typeof pathObject !== "object") throw new TypeError('The "pathObject" argument must be of type Object. Received type ' + typeof pathObject);
        return _format("/", pathObject);
      },
      parse: function parse(path2) {
        assertPath(path2);
        var ret = {
          root: "",
          dir: "",
          base: "",
          ext: "",
          name: ""
        };
        if (path2.length === 0) return ret;
        var code = path2.charCodeAt(0);
        var isAbsolute = code === 47;
        var start;
        if (isAbsolute) {
          ret.root = "/";
          start = 1;
        } else start = 0;
        var startDot = -1;
        var startPart = 0;
        var end = -1;
        var matchedSlash = true;
        var i2 = path2.length - 1;
        var preDotState = 0;
        for (; i2 >= start; --i2) {
          code = path2.charCodeAt(i2);
          if (code === 47) {
            if (!matchedSlash) {
              startPart = i2 + 1;
              break;
            }
            continue;
          }
          if (end === -1) {
            matchedSlash = false;
            end = i2 + 1;
          }
          if (code === 46) {
            if (startDot === -1) startDot = i2;
            else if (preDotState !== 1) preDotState = 1;
          } else if (startDot !== -1) preDotState = -1;
        }
        if (startDot === -1 || end === -1 || preDotState === 0 || preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
          if (end !== -1) {
            if (startPart === 0 && isAbsolute) ret.base = ret.name = path2.slice(1, end);
            else ret.base = ret.name = path2.slice(startPart, end);
          }
        } else {
          if (startPart === 0 && isAbsolute) {
            ret.name = path2.slice(1, startDot);
            ret.base = path2.slice(1, end);
          } else {
            ret.name = path2.slice(startPart, startDot);
            ret.base = path2.slice(startPart, end);
          }
          ret.ext = path2.slice(startDot, end);
        }
        if (startPart > 0) ret.dir = path2.slice(0, startPart - 1);
        else if (isAbsolute) ret.dir = "/";
        return ret;
      },
      sep: "/",
      delimiter: ":",
      win32: null,
      posix: null
    };
    posix.posix = posix;
    module.exports = posix;
  }));
  var import_ini = /* @__PURE__ */ __toESM(require_ini(), 1);
  var import_path_browserify = /* @__PURE__ */ __toESM(require_path_browserify(), 1);
  var vendors = {
    ini: import_ini.default,
    path: import_path_browserify.default
  };
  var { ini: ini$2 } = vendors;
  var retroArchHandledCheat = 1;
  function normalizeCheat(cheat) {
    const { code, description, enabled } = typeof cheat === "string" ? { code: cheat } : cheat;
    return {
      code,
      ...description ? { description } : {},
      enabled: enabled === true
    };
  }
  function parseCheatFile(content) {
    const parsed = ini$2.parse(content);
    if (!("cheats" in parsed)) throw new Error("the content does not look like a RetroArch cheat file");
    const count = Number(parsed.cheats);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error(`the cheat file declares an invalid number of cheats: ${parsed.cheats}`);
    const cheats = [];
    for (let index = 0; index < count; index += 1) {
      const code = parsed[`cheat${index}_code`];
      if (!code || Number(parsed[`cheat${index}_handler`]) === retroArchHandledCheat) continue;
      cheats.push(normalizeCheat({
        code,
        description: parsed[`cheat${index}_desc`],
        enabled: parsed[`cheat${index}_enable`] === true
      }));
    }
    return cheats;
  }
  function resolveCheatTargets(cheats, target) {
    if (typeof target === "number") return Number.isInteger(target) && target >= 0 && target < cheats.length ? [target] : [];
    const byDescription = cheats.flatMap((cheat, index) => cheat.description === target ? [index] : []);
    if (byDescription.length > 0) return byDescription;
    return cheats.flatMap((cheat, index) => cheat.code === target ? [index] : []);
  }
  var originalSetImmediate = globalThis.setImmediate;
  var setImmediateChannel = null;
  var setImmediateQueue = [];
  function immediatePolyfill(callback, ...args) {
    if (typeof originalSetImmediate === "function") return originalSetImmediate(callback, ...args);
    if (typeof MessageChannel !== "undefined") {
      if (!setImmediateChannel) {
        setImmediateChannel = new MessageChannel();
        setImmediateChannel.port1.addEventListener("message", () => {
          const fn = setImmediateQueue.shift();
          if (fn) try {
            fn();
          } catch {
          }
        });
        setImmediateChannel.port1.start();
      }
      setImmediateQueue.push(() => callback(...args));
      setImmediateChannel.port2.postMessage(0);
      return 0;
    }
    return setTimeout(() => callback(...args), 0);
  }
  function installSetImmediatePolyfill() {
    if (typeof globalThis.setImmediate === "function") return;
    globalThis.setImmediate = immediatePolyfill;
  }
  function uninstallSetImmediatePolyfill() {
    if (globalThis.setImmediate === immediatePolyfill) delete globalThis.setImmediate;
  }
  var { path: path$4 } = vendors;
  var textEncoder = new TextEncoder();
  function urlBaseName(url) {
    let pathname = url;
    try {
      pathname = new URL(url).pathname;
    } catch {
    }
    const name = path$4.basename(pathname);
    try {
      return decodeURIComponent(name);
    } catch {
      return name;
    }
  }
  var i = 0;
  function id() {
    i += 1;
    return i;
  }
  function generateValidFileName(extension = "bin") {
    return `data${id()}.${extension}`;
  }
  function extractValidFileName(url) {
    let baseName = urlBaseName(url) || "";
    baseName = baseName.replaceAll(/["%*/:<>?\\|]/gu, "-");
    if (path$4.parse(baseName).ext) return baseName;
    return "";
  }
  function isAbsoluteUrl(string) {
    if (!string) return false;
    if (typeof string !== "string") return false;
    return [
      "http://",
      "https://",
      "//",
      "data:",
      "blob:"
    ].some((absolutePrefix) => string.startsWith(absolutePrefix));
  }
  function updateStyle(element, style) {
    if (!element) return;
    for (const rule in style) {
      const value = style[rule];
      element.style[rule] = value || null;
    }
  }
  function delay(time) {
    return new Promise((resolve) => {
      setTimeout(resolve, time);
    });
  }
  function isNil(obj) {
    return obj === void 0 || obj === null;
  }
  function isPlainObject$1(obj) {
    if (isNil(obj)) return false;
    return obj.constructor === Object || !obj.constructor;
  }
  function mergeProperty(target, source, key) {
    const targetValue = target[key];
    const sourceValue = source[key];
    if (isNil(targetValue)) target[key] = sourceValue;
    else if (Array.isArray(targetValue) && Array.isArray(sourceValue)) target[key] = [...targetValue, ...sourceValue];
    else if (isPlainObject$1(targetValue) && isPlainObject$1(sourceValue)) {
      target[key] = isPlainObject$1(targetValue) ? target[key] : {};
      merge(target[key], sourceValue);
    } else target[key] = sourceValue;
  }
  function merge(target, ...sources) {
    if (sources.length === 1) {
      const [source] = sources;
      for (const key in source) mergeProperty(target, source, key);
    } else for (const source of sources) merge(target, source);
  }
  function checkIsAborted(signal) {
    if (signal?.aborted) {
      uninstallSetImmediatePolyfill();
      throw new Error("Launch aborted");
    }
  }
  function padZero(number) {
    return (number < 10 ? "0" : "") + number;
  }
  async function getResult(value) {
    if (!value) return value;
    if (typeof value?.then === "function") return getResult(await value);
    if (typeof value === "function") return getResult(value());
    return value;
  }
  function isResolvableFileContent(value) {
    if (typeof value === "string") return true;
    return [
      globalThis.Response,
      globalThis.Uint8Array,
      globalThis.URL,
      globalThis.Request,
      globalThis.Response,
      globalThis.FileSystemFileHandle,
      globalThis.Blob
    ].some((clazz) => clazz && value instanceof clazz);
  }
  function isResolvableFileInput(value) {
    if (typeof value === "string") return true;
    if ("fileContent" in value) return true;
    if (Array.isArray(value)) return value.every((item) => isResolvableFileInput(item));
    return isResolvableFileContent(value);
  }
  function isZip(uint8Array) {
    return uint8Array[0] === 80 && uint8Array[1] === 75 && (uint8Array[2] === 3 || uint8Array[2] === 5 || uint8Array[2] === 7) && (uint8Array[3] === 4 || uint8Array[3] === 6 || uint8Array[3] === 8);
  }
  var { path: path$3 } = vendors;
  function getDefaultRetroarchConfig() {
    return {
      menu_driver: "rgui",
      menu_navigation_browser_filter_supported_extensions_enable: false,
      notification_show_cheats_applied: false,
      notification_show_when_menu_is_alive: true,
      savestate_auto_load: true,
      savestate_thumbnail_enable: true,
      stdin_cmd_enable: true,
      video_shader_enable: true,
      input_audio_mute: "nul",
      input_cheat_index_minus: "nul",
      input_cheat_index_plus: "nul",
      input_cheat_toggle: "nul",
      input_desktop_menu_toggle: "nul",
      input_exit_emulator: "nul",
      input_fps_toggle: "nul",
      input_frame_advance: "nul",
      input_game_focus_toggle: "nul",
      input_grab_mouse_toggle: "nul",
      input_hold_fast_forward: "nul",
      input_hold_slowmotion: "nul",
      input_load_state: "nul",
      input_netplay_game_watch: "nul",
      input_netplay_player_chat: "nul",
      input_pause_toggle: "nul",
      input_reset: "nul",
      input_rewind: "nul",
      input_save_state: "nul",
      input_screenshot: "nul",
      input_shader_next: "nul",
      input_shader_prev: "nul",
      input_shader_toggle: "nul",
      input_state_slot_decrease: "nul",
      input_state_slot_increase: "nul",
      input_toggle_fast_forward: "nul",
      input_toggle_fullscreen: "nul",
      input_volume_down: "nul",
      input_volume_up: "nul",
      input_player1_analog_dpad_mode: 1,
      input_player2_analog_dpad_mode: 1,
      input_player3_analog_dpad_mode: 1,
      input_player4_analog_dpad_mode: 1
    };
  }
  var cdnBaseUrl = "https://cdn.jsdelivr.net/gh";
  var coreRepo = "arianrhodsandlot/retroarch-emscripten-build";
  var coreVersion = "v1.22.2";
  var coreDirectory = "retroarch";
  var shaderRepo = "libretro/glsl-shaders";
  var shaderVersion = "468f67b6f6788e2719d1dd28dfb2c9b7c3db3cc7";
  var zipjsURL = "https://cdn.jsdelivr.net/npm/@zip.js/zip.js@2.8.11/+esm";
  var extractCache = /* @__PURE__ */ new Map();
  async function extractCore(core) {
    const url = `${cdnBaseUrl}/${coreRepo}@${coreVersion}/${coreDirectory}/${core}_libretro.zip`;
    const [{ BlobReader, BlobWriter, ZipReader }, response] = await Promise.all([import(
      /* @vite-ignore */
      /* webpackIgnore: true */
      zipjsURL
    ), fetch(url)]);
    const entries = await new ZipReader(new BlobReader(await response.blob())).getEntries();
    const result = {};
    await Promise.all(entries.map(async (entry) => {
      if (entry && !entry.directory) {
        if (entry.filename.endsWith(".js")) result.js = await entry.getData?.(new BlobWriter("application/octet-stream"));
        else if (entry.filename.endsWith(".wasm")) result.wasm = await entry.getData?.(new BlobWriter("application/octet-stream"));
      }
    }));
    if (!result.js || !result.wasm) throw new Error(`Failed to extract core files for ${core}`);
    return result;
  }
  async function extractCoreWithCache(core) {
    if (extractCache.has(core)) return extractCache.get(core);
    const promise = extractCore(core);
    extractCache.set(core, promise);
    const result = await promise;
    extractCache.delete(core);
    return result;
  }
  function getDefaultOptions() {
    return {
      element: "",
      retroarchConfig: getDefaultRetroarchConfig(),
      retroarchCoreConfig: {},
      runEmulatorManually: false,
      setupEmulatorManually: false,
      async resolveCoreJs(core) {
        if (typeof core !== "string") throw new TypeError("the core name must be a string");
        const { js } = await extractCoreWithCache(core);
        if (!js) throw new Error(`Failed to load core JS for ${core}`);
        return js;
      },
      async resolveCoreWasm(core) {
        if (typeof core !== "string") throw new TypeError("the core name must be a string");
        const { wasm } = await extractCoreWithCache(core);
        if (!wasm) throw new Error(`failed to load core WASM for ${core}`);
        return wasm;
      },
      resolveRom(file) {
        if (typeof file !== "string") return file || [];
        if (isAbsoluteUrl(file)) return file;
        const romRepo = {
          ".bin": "retrobrews/md-games",
          ".gb": "retrobrews/gbc-games",
          ".gba": "retrobrews/gba-games",
          ".gbc": "retrobrews/gbc-games",
          ".md": "retrobrews/md-games",
          ".nes": "retrobrews/nes-games",
          ".sfc": "retrobrews/snes-games",
          ".sms": "retrobrews/sms-games"
        }[path$3.extname(file)];
        if (romRepo) return `${cdnBaseUrl}/${romRepo}@master/${encodeURIComponent(file)}`;
        return file;
      },
      resolveBios(file) {
        return file;
      },
      resolveShader(name) {
        if (!name) return [];
        const preset = `${cdnBaseUrl}/${shaderRepo}@${shaderVersion}/${name}.glslp`;
        const segments = name.split(path$3.sep);
        segments.splice(-1, 0, "shaders");
        return [preset, `${cdnBaseUrl}/${shaderRepo}@${shaderVersion}/${segments.join(path$3.sep)}.glsl`];
      }
    };
  }
  var globalOptions = getDefaultOptions();
  function getGlobalOptions() {
    return globalOptions;
  }
  function updateGlobalOptions(options) {
    merge(globalOptions, options);
  }
  function resetGlobalOptions() {
    globalOptions = getDefaultOptions();
  }
  var { path: path$2 } = vendors;
  var fileNameHeaderRegex = /filename[^;=\n]*=(?<filename>(?<quote>['"]).*?\k<quote>|[^;\n]*)/u;
  var urlSegmentSeparator = /[?/#]/u;
  function isURLStringLike(value) {
    if (typeof value !== "string") return false;
    if ([
      "http://",
      "https://",
      "data:",
      "blob:",
      "./",
      "../"
    ].some((absolutePrefix) => value.startsWith(absolutePrefix))) return true;
    if (["#", "{"].some((char) => value.startsWith(char))) return false;
    if (value.includes("\n")) return false;
    const segments = value.split(urlSegmentSeparator);
    if (segments.length < 2) return false;
    return segments.every((segment) => segment.length < 100);
  }
  function isURL(value) {
    return typeof globalThis.URL === "function" && value instanceof globalThis.URL;
  }
  function isRequest(value) {
    return typeof globalThis.Request === "function" && value instanceof globalThis.Request;
  }
  function isResponse(value) {
    return typeof globalThis.Response === "function" && value instanceof globalThis.Response;
  }
  function isArrayBuffer(value) {
    return typeof globalThis.ArrayBuffer === "function" && value instanceof globalThis.ArrayBuffer;
  }
  function isUint8Array(value) {
    return typeof globalThis.Uint8Array === "function" && value instanceof globalThis.Uint8Array;
  }
  function isBlob(value) {
    return typeof globalThis.Blob === "function" && value instanceof globalThis.Blob;
  }
  function isFileSystemFileHandle(value) {
    return typeof globalThis.FileSystemFileHandle === "function" && value instanceof globalThis.FileSystemFileHandle;
  }
  function isFetchable(value) {
    return isURLStringLike(value) || isURL(value) || isRequest(value);
  }
  var ResolvableFile = class ResolvableFile2 {
    name = "";
    /** The base name of the file, without its extension. */
    get baseName() {
      return path$2.parse(this.name).name;
    }
    /** The extension name of the file, with a leading ".". */
    get extension() {
      return path$2.parse(this.name).ext;
    }
    arrayBuffer;
    blob;
    blobType = "application/octet-stream";
    objectUrl;
    raw;
    signal;
    text;
    uint8Array;
    urlResolver;
    constructor({ blobType, name, raw, signal, urlResolver }) {
      this.raw = raw;
      if (signal) this.signal = signal;
      if (urlResolver) this.urlResolver = urlResolver;
      if (blobType) this.blobType = blobType;
      if (name) this.name = extractValidFileName(name);
    }
    static async create(rawOrOption) {
      if (isNil(rawOrOption)) throw new Error("parameter is not valid");
      if (rawOrOption instanceof ResolvableFile2) return rawOrOption;
      const option = typeof rawOrOption === "object" && "raw" in rawOrOption ? rawOrOption : { raw: rawOrOption };
      const resolvableFile = new ResolvableFile2(option);
      await resolvableFile.load();
      return resolvableFile;
    }
    dispose() {
      if (typeof this.objectUrl === "string") URL.revokeObjectURL(this.objectUrl);
    }
    async getArrayBuffer() {
      if (this.arrayBuffer) return this.arrayBuffer;
      this.arrayBuffer = await this.getBlob().arrayBuffer();
      return this.arrayBuffer;
    }
    getBlob() {
      if (!this.blob) throw new Error("blob is not available");
      return this.blob;
    }
    getObjectUrl() {
      if (this.objectUrl) return this.objectUrl;
      this.objectUrl = URL.createObjectURL(this.getBlob());
      return this.objectUrl;
    }
    async getText() {
      if (this.text !== void 0) return this.text;
      this.text = await this.getBlob().text();
      return this.text;
    }
    async getUint8Array() {
      if (this.uint8Array) return this.uint8Array;
      const arrayBuffer = await this.getArrayBuffer();
      this.uint8Array = new Uint8Array(arrayBuffer);
      return this.uint8Array;
    }
    async load() {
      const result = await getResult(this.urlResolver ? this.urlResolver(this) : this.raw);
      if (typeof result === "object" && "fileContent" in result && "fileName" in result) {
        const [fileName, fileContent] = await Promise.all([getResult(result.fileName), getResult(result.fileContent)]);
        await this.loadContent({
          fileContent,
          fileName
        });
      } else await this.loadContent(result);
    }
    loadArrayBuffer(arrayBuffer) {
      this.arrayBuffer = arrayBuffer;
      this.blob = new Blob([arrayBuffer], { type: this.blobType });
    }
    async loadContent(content) {
      if (isBlob(content)) this.blob = content;
      else if (isFetchable(content)) await this.loadFetchable(content);
      else if (typeof content === "string") this.loadPlainText(content);
      else if (isResolvableFileContent(content?.fileContent)) await this.loadObject(content);
      else if (isArrayBuffer(content)) this.loadArrayBuffer(content);
      else if (isUint8Array(content)) this.loadUint8Array(content);
      else if (isResponse(content)) await this.loadResponse(content);
      else if (isFileSystemFileHandle(content)) await this.loadFileSystemFileHandle(content);
      else throw new TypeError("failed to resolve the file, file content:", content);
      const extention = isZip(await this.getUint8Array()) ? "zip" : "bin";
      this.name ||= generateValidFileName(extention);
    }
    async loadFetchable(fetchable) {
      if (isRequest(fetchable)) this.name ||= extractValidFileName(fetchable.url);
      else if (isURL(fetchable)) this.name ||= extractValidFileName(fetchable.href);
      else this.name ||= extractValidFileName(fetchable);
      const response = await fetch(fetchable, { signal: this.signal || null });
      await this.loadResponse(response);
    }
    async loadFileSystemFileHandle(fileSystemFileHandle) {
      const file = await fileSystemFileHandle.getFile();
      this.blob = file;
      this.name = extractValidFileName(file.name);
    }
    async loadObject(object) {
      const [fileName, fileContent] = await Promise.all([getResult(object.fileName), getResult(object.fileContent)]);
      this.name ||= extractValidFileName(fileName);
      await this.loadContent(fileContent);
    }
    loadPlainText(text) {
      this.blob = new Blob([text], { type: this.blobType });
    }
    async loadResponse(response) {
      const header = response.headers.get("Content-Disposition");
      if (header) {
        const extracted = fileNameHeaderRegex.exec(header)?.groups?.filename?.replaceAll(/['"]/gu, "");
        if (extracted) this.name ||= extractValidFileName(extracted);
      }
      if (!response.ok) throw new Error("Failed to load response", { cause: response });
      this.blob = await response.blob();
      this.name ||= extractValidFileName(response.url);
    }
    loadUint8Array(uint8Array) {
      this.uint8Array = uint8Array;
      this.blob = new Blob([uint8Array], { type: this.blobType });
    }
  };
  function isPlainObject(value) {
    if (typeof value !== "object" || value === null) return false;
    const prototype = Object.getPrototypeOf(value);
    return (prototype === null || prototype === Object.prototype || Object.getPrototypeOf(prototype) === null) && !(Symbol.toStringTag in value) && !(Symbol.iterator in value);
  }
  function isValidCacheKey(cacheKey) {
    return typeof cacheKey === "string" || isPlainObject(cacheKey);
  }
  function getCacheStore() {
    return {
      bios: /* @__PURE__ */ new Map(),
      core: /* @__PURE__ */ new Map(),
      rom: /* @__PURE__ */ new Map(),
      shader: /* @__PURE__ */ new Map(),
      sram: /* @__PURE__ */ new Map(),
      state: /* @__PURE__ */ new Map()
    };
  }
  var EmulatorOptions = class EmulatorOptions2 {
    static cacheStorage = getCacheStore();
    beforeLaunch;
    bios = [];
    cache = {
      bios: false,
      core: false,
      rom: false,
      shader: false,
      sram: false,
      state: false
    };
    cheats = [];
    core = {};
    element;
    /**
    * An option to override the `Module` object for Emscripten. See [Module object](https://emscripten.org/docs/api_reference/module.html).
    *
    * This is a low level option and not well tested, so use it at your own risk.
    */
    emscriptenModule;
    onLog;
    respondToGlobalEvents;
    rom = [];
    shader = [];
    signal;
    /**
    *
    * The size of the canvas element.
    * If it's `'auto'`, the canvas element will keep its original size, or it's width and height will be updated as specified.
    */
    size;
    sram;
    sramType;
    state;
    multiDisc;
    multiDiscRom;
    multiDiscIndex;
    waitForInteraction;
    /**
    * RetroArch config.
    * Not all options can make effects in browser.
    */
    get retroarchConfig() {
      const options = {};
      merge(options, getGlobalOptions().retroarchConfig, this.nostalgistOptions.retroarchConfig);
      return options;
    }
    /**
    * RetroArch core config.
    * Not all options can make effects in browser.
    */
    get retroarchCoreConfig() {
      const options = {};
      merge(options, getGlobalOptions().retroarchCoreConfig, this.nostalgistOptions.retroarchCoreConfig);
      return options;
    }
    get style() {
      const { element, style } = this.nostalgistOptions;
      const defaultAppearanceStyle = {
        backgroundColor: "black",
        imageRendering: "pixelated"
      };
      if (element) {
        merge(defaultAppearanceStyle, style);
        return defaultAppearanceStyle;
      }
      const defaultLayoutStyle = {
        height: "100%",
        left: "0",
        position: "fixed",
        top: "0",
        width: "100%",
        zIndex: "1"
      };
      merge(defaultLayoutStyle, defaultAppearanceStyle, style);
      return defaultLayoutStyle;
    }
    loadPromises = [];
    nostalgistOptions;
    constructor(options) {
      this.nostalgistOptions = options;
      this.emscriptenModule = options.emscriptenModule ?? {};
      this.cheats = (options.cheats ?? []).map((cheat) => normalizeCheat(cheat));
      this.onLog = options.onLog;
      this.respondToGlobalEvents = options.respondToGlobalEvents ?? true;
      this.signal = options.signal;
      this.size = options.size ?? "auto";
      this.sramType = options.sramType ?? "srm";
      this.waitForInteraction = options.waitForInteraction;
      this.element = this.getElement();
      if (typeof options.cache === "boolean") for (const key in this.cache) this.cache[key] = options.cache;
      else Object.assign(this.cache, options.cache);
    }
    static async create(options) {
      const emulatorOptions = new EmulatorOptions2(options);
      await emulatorOptions.load();
      return emulatorOptions;
    }
    static resetCacheStore() {
      Object.assign(EmulatorOptions2.cacheStorage, getCacheStore());
    }
    async load() {
      this.loadFromCache();
      await Promise.all(this.loadPromises);
      this.saveToCache();
    }
    loadFromCache() {
      const loadPromises = [];
      const loadMethodMap = {
        bios: this.updateBios,
        core: this.updateCore,
        rom: this.updateRom,
        shader: this.updateShader,
        sram: this.updateSRAM,
        state: this.updateState
      };
      for (const key in this.cache) {
        const field = key;
        if (this.cache[field]) {
          const cache = EmulatorOptions2.cacheStorage[field];
          const cacheKey = this.nostalgistOptions[field];
          if (isValidCacheKey(cacheKey)) {
            const cacheValue = cache.get(cacheKey);
            if (cacheValue) {
              this[field] = cacheValue;
              continue;
            }
          }
        }
        const promise = loadMethodMap[field].call(this);
        loadPromises.push(promise);
      }
      this.loadPromises = loadPromises;
    }
    saveToCache() {
      for (const key in this.cache) {
        const field = key;
        if (this.cache[field]) {
          const cache = EmulatorOptions2.cacheStorage[field];
          const cacheKey = this.nostalgistOptions[field];
          const cacheValue = this[field];
          if (isValidCacheKey(cacheKey) && cacheValue) cache.set(cacheKey, cacheValue);
        }
      }
    }
    async updateSRAM() {
      if (this.nostalgistOptions.sram) this.sram = await ResolvableFile.create(this.nostalgistOptions.sram);
    }
    async updateState() {
      if (this.nostalgistOptions.state) this.state = await ResolvableFile.create(this.nostalgistOptions.state);
    }
    getElement() {
      if (typeof document !== "object") throw new TypeError("document must be an object");
      let { element } = this.nostalgistOptions;
      if (typeof element === "string" && element) {
        const canvas = document.body.querySelector(element);
        if (!canvas) throw new Error(`can not find element "${element}"`);
        if (!(canvas instanceof HTMLCanvasElement)) throw new TypeError(`element "${element}" is not a canvas element`);
        element = canvas;
      }
      if (!element) element = document.createElement("canvas");
      if (element instanceof HTMLCanvasElement) {
        element.id = "canvas";
        return element;
      }
      throw new TypeError("invalid element");
    }
    async updateBios() {
      const { resolveBios } = this.nostalgistOptions;
      let { bios } = this.nostalgistOptions;
      if (!bios) return;
      bios = await getResult(bios);
      if (!bios) return;
      const biosFiles = Array.isArray(bios) ? bios : [bios];
      this.bios = await Promise.all(biosFiles.map((raw) => ResolvableFile.create(typeof raw === "string" ? {
        raw,
        signal: this.signal,
        urlResolver: () => resolveBios(raw, this.nostalgistOptions)
      } : {
        raw,
        signal: this.signal
      })));
    }
    async updateCore() {
      const { core, resolveCoreJs, resolveCoreWasm } = this.nostalgistOptions;
      if (typeof core === "object" && "js" in core && "name" in core && "wasm" in core) {
        const [js, wasm] = await Promise.all([ResolvableFile.create(core.js), ResolvableFile.create(core.wasm)]);
        this.core = {
          js,
          name: core.name,
          wasm
        };
        return;
      }
      const [coreResolvable, coreWasmResolvable] = await Promise.all([resolveCoreJs, resolveCoreWasm].map((resolver) => ResolvableFile.create({
        raw: core,
        signal: this.signal,
        urlResolver: () => resolver(core, this.nostalgistOptions)
      })));
      const name = typeof core === "string" ? core : coreResolvable.name;
      this.core = {
        js: coreResolvable,
        name,
        wasm: coreWasmResolvable
      };
    }
    async updateRom() {
      let { rom } = this.nostalgistOptions;
      if (!rom) return;
      rom = await getResult(rom);
      if (!rom) return;
      const romFiles = Array.isArray(rom) ? rom : [rom];
      const firstFile = await this.createResolvableFile(romFiles[0]);
      this.multiDisc = firstFile.name.endsWith(".m3u");
      this.rom = [firstFile];
      if (this.multiDisc) {
        this.rom.push(await this.createResolvableFile(romFiles[1]));
        this.multiDiscRom = /* @__PURE__ */ new Map();
        for (const [index, file] of romFiles.slice(2).entries()) this.multiDiscRom?.set(index + 2, file);
        return;
      }
      this.rom.push(...await Promise.all(romFiles.slice(1).map((file) => this.createResolvableFile(file))));
    }
    async createResolvableFile(file) {
      const { resolveRom } = this.nostalgistOptions;
      const rom = await ResolvableFile.create(typeof file === "string" ? {
        raw: file,
        signal: this.signal,
        urlResolver: () => resolveRom(file, this.nostalgistOptions)
      } : {
        raw: file,
        signal: this.signal
      });
      rom.name ||= generateValidFileName();
      return rom;
    }
    async updateShader() {
      const { resolveShader } = this.nostalgistOptions;
      let { shader } = this.nostalgistOptions;
      if (!shader) return;
      shader = await getResult(shader);
      if (!shader) return;
      let rawShaderFile = await resolveShader(shader, this.nostalgistOptions);
      if (!rawShaderFile) return;
      rawShaderFile = await getResult(rawShaderFile);
      if (!rawShaderFile) return;
      const rawShaderFiles = Array.isArray(rawShaderFile) ? rawShaderFile : [rawShaderFile];
      this.shader = await Promise.all(rawShaderFiles.map((rawShaderFile2) => ResolvableFile.create({
        raw: rawShaderFile2,
        signal: this.signal
      })));
    }
  };
  var coreInfoMap = {
    "3dengine": { corename: "3DEngine" },
    "4do": {
      corename: "4DO",
      savestate: true
    },
    "81": { savestate: true },
    "2048": {
      savestate: true,
      supportsNoGame: true
    },
    a5200: { savestate: true },
    advanced_tests: {
      corename: "Advanced Test",
      supportsNoGame: true
    },
    ardens: {
      corename: "Ardens",
      savestate: true
    },
    arduous: { corename: "Arduous" },
    atari800: {
      corename: "Atari800",
      savestate: true
    },
    bk: { savestate: true },
    blastem: {
      corename: "BlastEm",
      savestate: true
    },
    bluemsx: {
      corename: "blueMSX",
      savestate: true
    },
    bnes: {
      corename: "bnes/higan",
      savestate: true
    },
    boom3: {},
    boom3_xp: {},
    bsnes: { savestate: true },
    bsnes_cplusplus98: {
      cheats: true,
      corename: "bsnes C++98 (v085)",
      savestate: true
    },
    bsnes_hd_beta: {
      corename: "bsnes-hd beta",
      savestate: true
    },
    bsnes_mercury_accuracy: {
      cheats: true,
      corename: "bsnes-mercury Accuracy",
      savestate: true
    },
    bsnes_mercury_balanced: {
      cheats: true,
      corename: "bsnes-mercury Balanced",
      savestate: true
    },
    bsnes_mercury_performance: {
      cheats: true,
      corename: "bsnes-mercury Performance",
      savestate: true
    },
    bsnes2014_accuracy: {
      cheats: true,
      corename: "bsnes 2014 Accuracy",
      savestate: true
    },
    bsnes2014_balanced: {
      cheats: true,
      corename: "bsnes 2014 Balanced",
      savestate: true
    },
    bsnes2014_performance: {
      cheats: true,
      corename: "bsnes 2014 Performance",
      savestate: true
    },
    cannonball: {
      corename: "Cannonball",
      supportsNoGame: true
    },
    cap32: {
      corename: "Caprice32",
      savestate: true,
      supportsNoGame: true
    },
    cdi2015: { corename: "Philips CDi 2015" },
    chailove: {
      cheats: true,
      corename: "ChaiLove",
      savestate: true
    },
    chimerasnes: {
      cheats: true,
      corename: "ChimeraSNES",
      savestate: true
    },
    citra: {
      corename: "Citra",
      savestate: true
    },
    citra_canary: { corename: "Citra Canary/Experimental" },
    citra2018: { corename: "Citra 2018" },
    craft: {
      corename: "Craft",
      supportsNoGame: true
    },
    crocods: {
      corename: "CrocoDS",
      savestate: true
    },
    cruzes: {
      corename: "Cruzes",
      supportsNoGame: true
    },
    daphne: { corename: "Daphne" },
    desmume: {
      cheats: true,
      corename: "DeSmuME",
      savestate: true
    },
    desmume2015: {
      cheats: true,
      corename: "DeSmuME 2015",
      savestate: true
    },
    dinothawr: {
      corename: "Dinothawr",
      supportsNoGame: true
    },
    directxbox: { corename: "DirectXBox" },
    dirksimple: {
      corename: "DirkSimple",
      savestate: true
    },
    dolphin: {
      corename: "Dolphin",
      savestate: true
    },
    dolphin_launcher: {
      corename: "Dolphin Launcher",
      supportsNoGame: true
    },
    dosbox: {
      corename: "DOSBox",
      supportsNoGame: true
    },
    dosbox_core: {
      corename: "DOSBox-core",
      supportsNoGame: true
    },
    dosbox_pure: {
      cheats: true,
      corename: "DOSBox-pure",
      savestate: true,
      supportsNoGame: true
    },
    dosbox_svn: {
      corename: "DOSBox-SVN",
      supportsNoGame: true
    },
    dosbox_svn_ce: {
      corename: "DOSBox-SVN CE",
      supportsNoGame: true
    },
    duckstation: {
      corename: "DuckStation",
      savestate: true
    },
    easyrpg: { corename: "EasyRPG Player" },
    ecwolf: {
      corename: "ECWolf",
      savestate: true
    },
    emuscv: {
      corename: "EmuSCV",
      supportsNoGame: true
    },
    emux_chip8: { corename: "Emux CHIP-8" },
    emux_gb: { corename: "Emux GB" },
    emux_nes: { corename: "Emux NES" },
    emux_sms: { corename: "Emux SMS" },
    ep128emu_core: {
      cheats: true,
      corename: "ep128emu-core",
      savestate: true,
      supportsNoGame: true
    },
    fake08: {
      corename: "FAKE-08",
      savestate: true
    },
    fbalpha2012: {
      corename: "FB Alpha 2012",
      savestate: true
    },
    fbalpha2012_cps1: {
      corename: "FB Alpha 2012 CPS-1",
      savestate: true
    },
    fbalpha2012_cps2: {
      corename: "FB Alpha 2012 CPS-2",
      savestate: true
    },
    fbalpha2012_cps3: {
      corename: "FB Alpha 2012 CPS-3",
      savestate: true
    },
    fbalpha2012_neogeo: {
      corename: "FB Alpha 2012 Neo Geo",
      savestate: true
    },
    fbneo: {
      cheats: true,
      corename: "FinalBurn Neo",
      savestate: true
    },
    fceumm: {
      cheats: true,
      corename: "FCEUmm",
      savestate: true
    },
    ffmpeg: { corename: "FFmpeg" },
    fixgb: { corename: "fixGB" },
    fixnes: { corename: "fixNES" },
    flycast: {
      corename: "Flycast",
      savestate: true
    },
    flycast_gles2: {
      corename: "Flycast GLES2",
      savestate: true
    },
    fmsx: { corename: "fMSX" },
    freechaf: { corename: "FreeChaF" },
    freeintv: { corename: "FreeIntv" },
    freej2me: { corename: "FreeJ2ME" },
    frodo: { corename: "Frodo" },
    fsuae: { corename: "FS-UAE" },
    fuse: { corename: "Fuse" },
    galaksija: { supportsNoGame: true },
    gambatte: {
      corename: "Gambatte",
      savestate: true
    },
    gearboy: { corename: "Gearboy" },
    gearcoleco: { corename: "Gearcoleco" },
    gearsystem: { corename: "Gearsystem" },
    genesis_plus_gx: {
      cheats: true,
      corename: "Genesis Plus GX",
      savestate: true
    },
    genesis_plus_gx_wide: {
      cheats: true,
      corename: "Genesis Plus GX Wide",
      savestate: true
    },
    gme: { corename: "Game Music Emu" },
    gong: {
      corename: "Gong",
      savestate: true,
      supportsNoGame: true
    },
    gpsp: {
      corename: "gpSP",
      savestate: true
    },
    gw: { corename: "GW" },
    handy: {
      corename: "Handy",
      savestate: true
    },
    hatari: {
      corename: "Hatari",
      savestate: true
    },
    hbmame: { corename: "HBMAME (Git)" },
    higan_sfc: {
      corename: "nSide (Super Famicom Accuracy)",
      savestate: true
    },
    higan_sfc_balanced: {
      corename: "nSide (Super Famicom Balanced)",
      savestate: true
    },
    imageviewer: { corename: "Imageviewer" },
    ishiiruka: {
      corename: "Ishiiruka",
      savestate: true
    },
    jaxe: { corename: "JAXE" },
    jumpnbump: { corename: "jumpnbump" },
    kronos: {
      cheats: true,
      corename: "Kronos",
      savestate: true
    },
    lowresnx: { corename: "lowresnx" },
    lutro: { corename: "Lutro" },
    mame: {
      corename: "MAME",
      savestate: true
    },
    mame2000: {
      corename: "MAME 2000 (0.37b5)",
      savestate: true
    },
    mame2003: {
      corename: "MAME 2003 (0.78)",
      savestate: true
    },
    mame2003_midway: {
      corename: "MAME 2003 Midway (0.78)",
      savestate: true
    },
    mame2003_plus: {
      corename: "MAME 2003-Plus",
      savestate: true
    },
    mame2009: { corename: "MAME 2009 (0.135u4)" },
    mame2010: { corename: "MAME 2010 (0.139)" },
    mame2015: { corename: "MAME 2015 (0.160)" },
    mame2016: { corename: "MAME 2016 (0.174)" },
    mamearcade: { corename: "MAME (Git)" },
    mamemess: {
      corename: "MESS (Git)",
      savestate: true
    },
    mednafen_gba: { corename: "Beetle GBA" },
    mednafen_lynx: { corename: "Beetle Lynx" },
    mednafen_ngp: {
      corename: "Beetle NeoPop",
      savestate: true
    },
    mednafen_pce: {
      corename: "Beetle PCE",
      savestate: true
    },
    mednafen_pce_fast: {
      corename: "Beetle PCE Fast",
      savestate: true
    },
    mednafen_pcfx: { corename: "Beetle PC-FX" },
    mednafen_psx: {
      cheats: true,
      corename: "Beetle PSX",
      savestate: true
    },
    mednafen_psx_hw: {
      cheats: true,
      corename: "Beetle PSX HW",
      savestate: true
    },
    mednafen_saturn: {
      cheats: true,
      corename: "Beetle Saturn",
      savestate: true
    },
    mednafen_snes: {
      corename: "Beetle bsnes",
      savestate: true
    },
    mednafen_supafaust: {
      cheats: true,
      corename: "Beetle Supafaust",
      savestate: true
    },
    mednafen_supergrafx: {
      cheats: true,
      corename: "Beetle SuperGrafx",
      savestate: true
    },
    mednafen_vb: { corename: "Beetle VB" },
    mednafen_wswan: {
      corename: "Beetle WonderSwan",
      savestate: true
    },
    melonds: { corename: "melonDS" },
    mesen: {
      cheats: true,
      corename: "Mesen",
      savestate: true
    },
    "mesen-s": { corename: "Mesen-S" },
    mess2015: { corename: "MESS 2015 (0.160)" },
    meteor: { corename: "Meteor" },
    mgba: {
      cheats: true,
      corename: "mGBA",
      savestate: true
    },
    minivmac: { corename: "MinivmacII" },
    mojozork: {
      corename: "mojozork",
      savestate: true
    },
    moonlight: {
      corename: "Moonlight",
      supportsNoGame: true
    },
    mpv: { corename: "MPV" },
    mrboom: {
      corename: "Mr.Boom",
      savestate: true,
      supportsNoGame: true
    },
    mu: {
      corename: "Mu",
      supportsNoGame: true
    },
    mupen64plus_next: {
      cheats: true,
      corename: "Mupen64Plus-Next",
      savestate: true
    },
    mupen64plus_next_develop: {
      cheats: true,
      corename: "Mupen64Plus-Next",
      savestate: true
    },
    mupen64plus_next_gles2: {
      cheats: true,
      corename: "Mupen64Plus-Next",
      savestate: true
    },
    mupen64plus_next_gles3: {
      cheats: true,
      corename: "Mupen64Plus-Next",
      savestate: true
    },
    nekop2: {
      corename: "Neko Project II",
      savestate: true
    },
    neocd: { corename: "NeoCD" },
    nes: { savestate: true },
    nestopia: {
      cheats: true,
      corename: "Nestopia",
      savestate: true
    },
    np2kai: {
      corename: "Neko Project II Kai",
      savestate: true
    },
    numero: {
      corename: "Numero",
      savestate: true,
      supportsNoGame: true
    },
    nxengine: {
      corename: "NXEngine",
      supportsNoGame: true
    },
    o2em: {
      corename: "O2EM",
      savestate: true
    },
    oberon: { corename: "Oberon" },
    openlara: { corename: "OpenLara" },
    opentyrian: {
      corename: "OpenTyrian",
      supportsNoGame: true
    },
    opera: {
      corename: "Opera",
      savestate: true,
      supportsNoGame: true
    },
    parallel_n64: {
      corename: "ParaLLEl N64",
      savestate: true
    },
    parallel_n64_debug: {
      corename: "ParaLLEl (Debug)",
      savestate: true
    },
    pascal_pong: {
      corename: "PascalPong",
      supportsNoGame: true
    },
    pcem: {
      corename: "PCem",
      supportsNoGame: true
    },
    pcsx_rearmed: {
      cheats: true,
      corename: "PCSX-ReARMed",
      savestate: true
    },
    pcsx_rearmed_interpreter: {
      cheats: true,
      corename: "PCSX ReARMed [Interpreter]",
      savestate: true
    },
    pcsx_rearmed_neon: {
      cheats: true,
      corename: "PCSX ReARMed [NEON]",
      savestate: true
    },
    pcsx1: { corename: "PCSX1" },
    pcsx2: {
      corename: "LRPS2",
      savestate: true
    },
    picodrive: {
      cheats: true,
      corename: "PicoDrive",
      savestate: true
    },
    play: {
      corename: "Play!",
      savestate: true
    },
    pocketcdg: { corename: "PocketCDG" },
    pokemini: {
      corename: "PokeMini",
      savestate: true
    },
    potator: {
      corename: "Potator",
      savestate: true
    },
    ppsspp: {
      corename: "PPSSPP",
      savestate: true
    },
    prboom: {
      cheats: true,
      corename: "PrBoom",
      savestate: true
    },
    prosystem: {
      corename: "ProSystem",
      savestate: true
    },
    puae: {
      cheats: true,
      corename: "PUAE",
      savestate: true,
      supportsNoGame: true
    },
    puae2021: {
      cheats: true,
      corename: "PUAE 2021",
      savestate: true,
      supportsNoGame: true
    },
    puzzlescript: {
      corename: "puzzlescript",
      savestate: true
    },
    px68k: {
      corename: "PX68k",
      supportsNoGame: true
    },
    quasi88: {
      cheats: true,
      corename: "QUASI88",
      savestate: true,
      supportsNoGame: true
    },
    quicknes: {
      corename: "QuickNES",
      savestate: true
    },
    race: {
      corename: "RACE",
      savestate: true
    },
    redbook: { corename: "Redbook" },
    reminiscence: {
      corename: "REminiscence",
      savestate: true
    },
    remotejoy: {
      corename: "RemoteJoy",
      supportsNoGame: true
    },
    retro8: { corename: "Retro8" },
    retrodream: { corename: "RetroDream" },
    rustation: { corename: "Rustation" },
    same_cdi: { corename: "SAME CDi (Git)" },
    sameboy: { corename: "SameBoy" },
    sameduck: {
      corename: "SameDuck",
      savestate: true
    },
    scummvm: {
      corename: "ScummVM",
      supportsNoGame: true
    },
    simcp: { corename: "SimCoupe" },
    smsplus: { corename: "SMS Plus GX" },
    snes9x: {
      cheats: true,
      corename: "Snes9x",
      savestate: true
    },
    snes9x2002: {
      cheats: true,
      corename: "Snes9x 2002",
      savestate: true
    },
    snes9x2005: {
      cheats: true,
      corename: "Snes9x 2005",
      savestate: true
    },
    snes9x2005_plus: {
      cheats: true,
      corename: "Snes9x 2005 Plus",
      savestate: true
    },
    snes9x2010: {
      cheats: true,
      corename: "Snes9x 2010",
      savestate: true
    },
    squirreljme: {
      corename: "SquirrelJME",
      supportsNoGame: true
    },
    stella: {
      corename: "Stella",
      savestate: true
    },
    stella2014: {
      corename: "Stella 2014",
      savestate: true
    },
    stonesoup: { corename: "Dungeon Crawl Stone Soup" },
    superbroswar: { corename: "superbroswar" },
    swanstation: {
      corename: "SwanStation",
      savestate: true
    },
    tempgba: { corename: "TempGBA" },
    test: {
      corename: "Test",
      supportsNoGame: true
    },
    test_netplay: {
      corename: "netplay-test",
      supportsNoGame: true
    },
    testaudio_callback: {
      corename: "TestAudio Callback",
      supportsNoGame: true
    },
    testaudio_no_callback: {
      corename: "TestAudio NoCallback",
      supportsNoGame: true
    },
    testaudio_playback_wav: {
      corename: "TestAudio Playback Wav",
      supportsNoGame: true
    },
    testgl: {
      corename: "TestGL",
      supportsNoGame: true
    },
    testgl_compute_shaders: {
      corename: "TestGL ComputeShaders",
      supportsNoGame: true
    },
    testgl_ff: {
      corename: "TestGL (FF)",
      supportsNoGame: true
    },
    testinput_buttontest: {
      corename: "Button Test",
      supportsNoGame: true
    },
    testretroluxury: {
      corename: "Test RetroLuxury",
      supportsNoGame: true
    },
    testsw: {
      corename: "TestSW",
      supportsNoGame: true
    },
    testsw_vram: {
      corename: "TestSW VRAM",
      supportsNoGame: true
    },
    testvulkan: {
      corename: "TestVulkan",
      supportsNoGame: true
    },
    testvulkan_async_compute: {
      corename: "TestVulkan AsyncCompute",
      supportsNoGame: true
    },
    tgbdual: {
      corename: "TGB Dual",
      savestate: true
    },
    theodore: {
      corename: "theodore",
      savestate: true,
      supportsNoGame: true
    },
    thepowdertoy: {
      corename: "ThePowderToy",
      savestate: true,
      supportsNoGame: true
    },
    tic80: {
      cheats: true,
      corename: "TIC-80",
      savestate: true
    },
    tyrquake: {
      cheats: true,
      corename: "TyrQuake"
    },
    uae4arm: {
      corename: "UAE4ARM",
      savestate: true
    },
    ume2015: { corename: "UME 2015 (0.160)" },
    uw8: {
      corename: "MicroW8",
      savestate: true
    },
    uzem: { savestate: true },
    vaporspec: {
      corename: "VaporSpec",
      savestate: true
    },
    vba_next: {
      corename: "VBA Next",
      savestate: true
    },
    vbam: {
      cheats: true,
      corename: "VBA-M",
      savestate: true
    },
    vecx: { savestate: true },
    vemulator: { corename: "VeMUlator" },
    vice_x64: {
      cheats: true,
      corename: "VICE x64",
      savestate: true,
      supportsNoGame: true
    },
    vice_x64dtv: {
      cheats: true,
      corename: "VICE x64dtv",
      savestate: true,
      supportsNoGame: true
    },
    vice_x64sc: {
      cheats: true,
      corename: "VICE x64sc",
      savestate: true,
      supportsNoGame: true
    },
    vice_x128: {
      cheats: true,
      corename: "VICE x128",
      savestate: true,
      supportsNoGame: true
    },
    vice_xcbm2: {
      cheats: true,
      corename: "VICE xcbm2",
      savestate: true,
      supportsNoGame: true
    },
    vice_xcbm5x0: {
      cheats: true,
      corename: "VICE xcbm5x0",
      savestate: true,
      supportsNoGame: true
    },
    vice_xpet: {
      cheats: true,
      corename: "VICE xpet",
      savestate: true,
      supportsNoGame: true
    },
    vice_xplus4: {
      cheats: true,
      corename: "VICE xplus4",
      savestate: true,
      supportsNoGame: true
    },
    vice_xscpu64: {
      cheats: true,
      corename: "VICE xscpu64",
      savestate: true,
      supportsNoGame: true
    },
    vice_xvic: {
      cheats: true,
      corename: "VICE xvic",
      savestate: true,
      supportsNoGame: true
    },
    vircon32: {
      corename: "Vircon32",
      supportsNoGame: true
    },
    virtualjaguar: { corename: "Virtual Jaguar" },
    virtualxt: {},
    vitaquake2: { corename: "vitaQuake 2" },
    "vitaquake2-rogue": { corename: "vitaQuake 2 [Rogue]" },
    "vitaquake2-xatrix": { corename: "vitaQuake 2 [Xatrix]" },
    "vitaquake2-zaero": { corename: "vitaQuake 2 [Zaero]" },
    vitaquake3: { corename: "vitaQuake 3" },
    vitavoyager: { corename: "vitaVoyager" },
    wasm4: {
      corename: "WASM-4",
      savestate: true
    },
    x1: {},
    x64sdl: { corename: "VICE SDL" },
    xrick: {
      corename: "XRick",
      supportsNoGame: true
    },
    yabasanshiro: {
      cheats: true,
      corename: "YabaSanshiro",
      savestate: true
    },
    yabause: {
      cheats: true,
      corename: "Yabause",
      savestate: true
    }
  };
  var keyboardCodeMap = {
    add: "NumpadAdd",
    alt: "AltLeft",
    backquote: "Backquote",
    backslash: "",
    backspace: "Backspace",
    capslock: "CapsLock",
    comma: "Comma",
    ctrl: "ControlLeft",
    del: "Delete",
    divide: "NumpadDivide",
    down: "ArrowDown",
    end: "End",
    enter: "Enter",
    equals: "Equal",
    escape: "Escape",
    home: "Home",
    insert: "Insert",
    kp_enter: "NumpadEnter",
    kp_equals: "NumpadEquals",
    kp_minus: "NumpadSubtract",
    kp_period: "NumpadDecimal",
    kp_plus: "NumpadAdd",
    left: "ArrowLeft",
    leftbracket: "BracketLeft",
    minus: "Minus",
    multiply: "NumpadMultiply",
    numlock: "NumLock",
    pagedown: "PageDown",
    pageup: "PageUp",
    pause: "Pause",
    period: "Period",
    print_screen: "PrintScreen",
    quote: "Quote",
    ralt: "AltRight",
    rctrl: "ControlRight",
    right: "ArrowRight",
    rightbracket: "BracketRight",
    rshift: "ShiftRight",
    scroll_lock: "ScrollLock",
    semicolon: "Semicolon",
    shift: "ShiftLeft",
    slash: "Slash",
    space: "Space",
    subtract: "NumpadSubtract",
    tab: "Tab",
    tilde: "",
    up: "ArrowUp"
  };
  var logTagPattern = /^\[(?<core>libretro )?(?<level>DEBUG|ERROR|INFO|WARN)\] ?/u;
  function parseLogLine(raw, stream) {
    const tag = logTagPattern.exec(raw);
    if (!tag?.groups) return {
      level: stream === "stderr" ? "error" : "info",
      message: raw,
      source: "frontend"
    };
    const { core, level } = tag.groups;
    return {
      level: level.toLowerCase(),
      message: raw.slice(tag[0].length),
      source: core ? "core" : "frontend"
    };
  }
  function logToConsole({ level, message, source }) {
    console[level](source === "core" ? `[libretro] ${message}` : message);
  }
  function emitLog(onLog, args, stream) {
    try {
      onLog(parseLogLine(args.map(String).join(" "), stream));
    } catch (error) {
      console.error(error);
    }
  }
  function getEmscriptenModuleOverrides(overrides, { onLog } = {}) {
    let resolveRunDependenciesPromise;
    const runDependenciesPromise = new Promise((resolve) => {
      resolveRunDependenciesPromise = resolve;
    });
    const handleLog = onLog ?? logToConsole;
    return {
      noExitRuntime: false,
      noInitialRun: true,
      locateFile(file) {
        return file;
      },
      async monitorRunDependencies(left) {
        if (left === 0) resolveRunDependenciesPromise();
        return await runDependenciesPromise;
      },
      print(...args) {
        emitLog(handleLog, args, "stdout");
      },
      printErr(...args) {
        emitLog(handleLog, args, "stderr");
      },
      quit(status, toThrow) {
        if (status) console.info(status, toThrow);
      },
      ...overrides
    };
  }
  function isGlobalScript(js) {
    return js.startsWith("var Module");
  }
  function isEsmScript(js) {
    return js.includes("import.meta.url");
  }
  async function patchCoreJs({ js, name }) {
    let jsContent = await js.getText();
    name = name.replaceAll("-", "_");
    if (isGlobalScript(jsContent)) jsContent = `export function getEmscripten({ Module }) {
        ${jsContent};
        Module.FS = FS;
        Module.PATH = PATH;
        Module.ERRNO_CODES = ERRNO_CODES;
        return {
          AL: typeof AL === 'undefined' ? null: AL,
          Browser: typeof Browser === 'undefined' ? null: Browser,
          JSEvents,
          Module,
          exit: _emscripten_force_exit
         }
      }`;
    else if (isEsmScript(jsContent)) jsContent = `${jsContent.replace("var setImmediate", "").replace("readyPromiseResolve(Module)", `readyPromiseResolve({
          AL: typeof AL === 'undefined' ? null: AL,
          Browser: typeof Browser === 'undefined' ? null: Browser,
          JSEvents,
          Module,
          exit: _emscripten_force_exit
        })`).replace("return moduleRtn;", `return moduleRtn.then((Module) => ({
          AL: typeof AL === 'undefined' ? null: AL,
          Browser: typeof Browser === 'undefined' ? null: Browser,
          JSEvents,
          exit: _emscripten_force_exit,
          ...Module,
        }));`)};
    export function getEmscripten({ Module }) {
      const fnA = (typeof libretro_${name} === "function") ? libretro_${name} : null;
      const fnB = (typeof ${name} === "function") ? ${name} : null;

      const factory = fnA || fnB;

      return factory ? factory(Module) : null;
    }
    `;
    return jsContent;
  }
  async function importCoreJsAsESM({ js, name }) {
    const jsContent = await patchCoreJs({
      js,
      name
    });
    const jsResolvable = await ResolvableFile.create({
      blobType: "application/javascript",
      raw: jsContent
    });
    const jsObjectUrl = jsResolvable.getObjectUrl();
    try {
      return await import(
        /* @vite-ignore */
        /* webpackIgnore: true */
        jsObjectUrl
      );
    } catch {
      return await new Function(`return import('${jsObjectUrl}')`)();
    } finally {
      jsResolvable.dispose();
    }
  }
  var { ini: ini$1, path: path$1 } = vendors;
  var userdataDirectory = "/home/web_user/retroarch/userdata";
  var bundleDirectory = "/home/web_user/retroarch/bundle";
  var contentDirectory = path$1.join(userdataDirectory, "content");
  var systemDirectory = path$1.join(userdataDirectory, "system");
  var configDirectory = path$1.join(userdataDirectory, "config");
  var screenshotsDirectory = path$1.join(userdataDirectory, "screenshots");
  var shaderDirectory = path$1.join(bundleDirectory, "shaders", "shaders_glsl");
  var shaderAssetsDirectory = path$1.join(shaderDirectory, "shaders");
  var configPath = path$1.join(userdataDirectory, "retroarch.cfg");
  var coreConfigPath = path$1.join(userdataDirectory, "retroarch-core-options.cfg");
  var EmulatorFileSystem = class EmulatorFileSystem2 {
    static bundleDirectory = bundleDirectory;
    static configDirectory = configDirectory;
    static configPath = configPath;
    static contentDirectory = contentDirectory;
    static coreConfigPath = coreConfigPath;
    static screenshotsDirectory = screenshotsDirectory;
    static shaderDirectory = shaderDirectory;
    static systemDirectory = systemDirectory;
    static userdataDirectory = userdataDirectory;
    emscriptenModule;
    signal;
    get FS() {
      return this.emscriptenModule.FS;
    }
    constructor({ emscriptenModule, signal }) {
      this.emscriptenModule = emscriptenModule;
      this.signal = signal;
    }
    static async create(...args) {
      const emulatorFileSystem = new EmulatorFileSystem2(...args);
      await emulatorFileSystem.prepare();
      return emulatorFileSystem;
    }
    mkdirTree(directory) {
      const { FS } = this;
      FS.mkdirTree(directory);
    }
    readdir(path2) {
      const { FS } = this;
      return FS.readdir(path2);
    }
    readFile(path2, encoding = "utf8") {
      const { FS } = this;
      return FS.readFile(path2, { encoding });
    }
    stat(path2) {
      const { FS } = this;
      try {
        return FS.stat(path2);
      } catch {
        return null;
      }
    }
    unlink(path2) {
      const { FS } = this;
      try {
        FS.unlink(path2);
      } catch {
      }
    }
    async waitForFile(fileName) {
      const maxRetries = 120;
      let lastSize = -1;
      let isFinished = false;
      let retryTimes = 0;
      while (retryTimes <= maxRetries && !isFinished) {
        await delay(Math.min(50 * 2 ** retryTimes, 500));
        checkIsAborted(this.signal);
        const stats = this.stat(fileName);
        if (stats) {
          const currentSize = stats.size;
          if (lastSize > 0 && currentSize === lastSize) isFinished = true;
          lastSize = currentSize;
        }
        retryTimes += 1;
      }
      if (!isFinished) throw new Error("fs timeout");
      return this.readFile(fileName, "binary").buffer;
    }
    async writeFile(filePath, fileContent) {
      const { FS } = this;
      const directory = path$1.dirname(filePath);
      const fileName = path$1.basename(filePath);
      const buffer = await (await ResolvableFile.create(fileContent)).getUint8Array();
      FS.createDataFile("/", fileName, buffer, true, false);
      const encoding = "binary";
      const data = this.readFile(fileName, encoding);
      this.mkdirTree(directory);
      FS.writeFile(filePath, data, { encoding });
      this.unlink(fileName);
    }
    async writeIni(path2, config) {
      if (!config) return;
      const clonedConfig = {};
      for (const key in config) clonedConfig[key] = `__${config[key]}__`;
      const fileContent = ini$1.stringify(clonedConfig, {
        platform: "linux",
        whitespace: true
      }).replaceAll("__", '"');
      await this.writeFile(path2, fileContent);
    }
    async prepare() {
      const directories = [
        configDirectory,
        contentDirectory,
        shaderDirectory,
        shaderAssetsDirectory,
        systemDirectory
      ];
      for (const directory of directories) this.mkdirTree(directory);
      const maxWaitTime = 100;
      let waitTime = 0;
      while (!this.emscriptenModule.asm && waitTime < maxWaitTime) {
        await delay(10);
        checkIsAborted(this.signal);
        waitTime += 5;
      }
    }
  };
  var { ini, path } = vendors;
  var interactableElements = [
    globalThis.HTMLAnchorElement,
    globalThis.HTMLButtonElement,
    globalThis.HTMLDetailsElement,
    globalThis.HTMLInputElement,
    globalThis.HTMLSelectElement,
    globalThis.HTMLTextAreaElement
  ].filter(Boolean);
  function isInteractable(element) {
    return element && interactableElements.some((clazz) => element instanceof clazz);
  }
  var Emulator = class {
    blobUrlJs;
    blobUrlWasm;
    cachedKeyboardCodes = null;
    cachedRetroarchConfigMtime = 0;
    canvasInitialSize = {
      height: 0,
      width: 0
    };
    emscripten;
    eventListeners = {
      beforeLaunch: [],
      onLaunch: []
    };
    fileSystem;
    gameStatus = "initial";
    globalDOMEventListeners = /* @__PURE__ */ new Map();
    messageQueue = [];
    options;
    get coreFullName() {
      const { core } = this.options;
      const coreFullName = coreInfoMap[core.name]?.corename || core.name;
      if (!coreFullName) throw new Error(`invalid core name: ${core.name}`);
      return coreFullName;
    }
    get enabledCheats() {
      return this.options.cheats.filter(({ enabled }) => enabled);
    }
    get fs() {
      if (!this.fileSystem) throw new Error("fileSystem is not ready");
      return this.fileSystem;
    }
    get romBaseName() {
      const { rom: [{ baseName }] } = this.options;
      return baseName;
    }
    get sramFileDirectory() {
      return path.join(EmulatorFileSystem.userdataDirectory, "saves", this.coreFullName);
    }
    get sramFilePath() {
      return path.join(this.sramFileDirectory, `${this.romBaseName}.${this.sramFileType}`);
    }
    get sramFileType() {
      return this.options.sramType;
    }
    get stateFileDirectory() {
      return path.join(EmulatorFileSystem.userdataDirectory, "states", this.coreFullName);
    }
    get stateFilePath() {
      return path.join(this.stateFileDirectory, `${this.romBaseName}.state`);
    }
    get stateThumbnailFilePath() {
      return `${this.stateFilePath}.png`;
    }
    constructor(options) {
      this.options = options;
    }
    addCheat(cheat) {
      this.options.cheats.push(normalizeCheat(cheat));
      return this.syncCheats();
    }
    callCommand(command) {
      const { Module } = this.getEmscripten();
      Module[command]?.();
    }
    clearCheats() {
      return this.setCheats([]);
    }
    disableCheat(target) {
      return this.setCheatsEnabled(target, false);
    }
    enableCheat(target) {
      return this.setCheatsEnabled(target, true);
    }
    exit(statusCode = 0) {
      const { exit, JSEvents } = this.getEmscripten();
      try {
        exit(statusCode);
      } catch {
      }
      JSEvents.removeAllEventListeners();
      this.removeGlobalDOMEventListeners();
      if (this.blobUrlWasm !== void 0) {
        URL.revokeObjectURL(this.blobUrlWasm);
        this.blobUrlWasm = void 0;
      }
      if (this.blobUrlJs !== void 0) {
        URL.revokeObjectURL(this.blobUrlJs);
        this.blobUrlJs = void 0;
      }
      uninstallSetImmediatePolyfill();
      this.gameStatus = "terminated";
    }
    getCheats() {
      return this.options.cheats.map((cheat) => ({ ...cheat }));
    }
    getEmscripten() {
      if (!this.emscripten) throw new Error("emulator is not ready");
      return this.emscripten;
    }
    getOptions() {
      return this.options;
    }
    getStatus() {
      return this.gameStatus;
    }
    async launch() {
      const { element, respondToGlobalEvents, signal, style, waitForInteraction } = this.options;
      updateStyle(element, style);
      const removeProperty = element.style.removeProperty.bind(element.style);
      element.style.removeProperty = (property) => {
        if (property !== "width" && property !== "height") return removeProperty(property);
        return element.style[property];
      };
      if (!element.isConnected) {
        document.body.append(element);
        signal?.addEventListener("abort", () => {
          element?.remove();
        });
      }
      this.canvasInitialSize = this.getElementSize();
      if (!respondToGlobalEvents) {
        if (!element.tabIndex || element.tabIndex === -1) element.tabIndex = 0;
        const { activeElement } = document;
        element.focus();
        signal?.addEventListener("abort", () => {
          if (activeElement instanceof HTMLElement) activeElement.focus();
        });
      }
      await this.runEventListeners("beforeLaunch");
      if (waitForInteraction) waitForInteraction({ done: async () => {
        this.runMain();
        await this.runEventListeners("onLaunch");
      } });
      else {
        this.runMain();
        await this.runEventListeners("onLaunch");
      }
    }
    async loadState(state) {
      this.clearStateFile();
      await this.fs.writeFile(this.stateFilePath, state);
      await this.fs.waitForFile(this.stateFilePath);
      this.sendCommand("LOAD_STATE");
    }
    on(event, callback) {
      this.eventListeners[event].push(callback);
      return this;
    }
    pause() {
      if (this.gameStatus === "running") this.sendCommand("PAUSE_TOGGLE");
      this.gameStatus = "paused";
    }
    async press(button, player = 1, time = 100) {
      const code = this.getKeyboardCode(button, player);
      if (code) await this.keyboardPress(code, time);
    }
    pressDown(button, player = 1) {
      const code = this.getKeyboardCode(button, player);
      if (code) this.keyboardDown(code);
    }
    pressUp(button, player = 1) {
      const code = this.getKeyboardCode(button, player);
      if (code) this.keyboardUp(code);
    }
    resize({ height, width }) {
      const { Module } = this.getEmscripten();
      if (typeof width === "number" && typeof height === "number") try {
        Module.setCanvasSize(width, height);
      } catch (error) {
        if (error instanceof DOMException) {
          Module.canvas.setAttribute("width", width.toString());
          Module.canvas.setAttribute("height", height.toString());
        } else throw error;
      }
    }
    restart() {
      this.sendCommand("RESET");
      this.resume();
    }
    resume() {
      if (this.gameStatus === "paused") this.sendCommand("PAUSE_TOGGLE");
      this.gameStatus = "running";
    }
    async saveSRAM() {
      this.fs.unlink(this.sramFilePath);
      this.callCommand("_cmd_savefiles");
      const buffer = await this.fs.waitForFile(this.sramFilePath);
      return new Blob([buffer], { type: "application/octet-stream" });
    }
    async saveState() {
      this.clearStateFile();
      this.sendCommand("SAVE_STATE");
      const savestateThumbnailEnable = this.options.retroarchConfig.savestate_thumbnail_enable;
      let stateBuffer;
      let stateThumbnailBuffer;
      if (savestateThumbnailEnable) [stateBuffer, stateThumbnailBuffer] = await Promise.all([this.fs.waitForFile(this.stateFilePath), this.fs.waitForFile(this.stateThumbnailFilePath)]);
      else stateBuffer = await this.fs.waitForFile(this.stateFilePath);
      this.clearStateFile();
      const state = new Blob([stateBuffer], { type: "application/octet-stream" });
      const thumbnail = stateThumbnailBuffer ? new Blob([stateThumbnailBuffer], { type: "image/png" }) : void 0;
      const { multiDiscIndex } = this.options;
      return {
        state,
        thumbnail,
        ...multiDiscIndex !== void 0 && { multiDiscIndex }
      };
    }
    async screenshot() {
      this.sendCommand("SCREENSHOT");
      const screenshotFileName = this.guessScreenshotFileName();
      const screenshotPath = path.join(EmulatorFileSystem.screenshotsDirectory, screenshotFileName);
      const buffer = await this.fs.waitForFile(screenshotPath);
      this.fs.unlink(screenshotPath);
      return new Blob([buffer], { type: "image/png" });
    }
    sendCommand(msg) {
      const exportedCommand = {
        LOAD_STATE: "_cmd_load_state",
        PAUSE_TOGGLE: "_cmd_toggle_pause",
        RESET: "_cmd_reset",
        SAVE_STATE: "_cmd_save_state",
        SCREENSHOT: "_cmd_take_screenshot"
      };
      const { Module } = this.getEmscripten();
      if (exportedCommand[msg] && exportedCommand[msg] in Module) this.callCommand(exportedCommand[msg]);
      else if ("EmscriptenSendCommand" in Module) Module.EmscriptenSendCommand?.(msg);
      else {
        const bytes = textEncoder.encode(`${msg}
`);
        this.messageQueue.push([bytes, 0]);
      }
    }
    setCheats(cheats) {
      this.options.cheats = cheats.map((cheat) => normalizeCheat(cheat));
      return this.syncCheats();
    }
    async setup() {
      await this.setupEmscripten();
      await this.setupFileSystem();
    }
    async switchDisc(index) {
      const { multiDiscRom } = this.options;
      if (!multiDiscRom) return;
      let delta = this.options.multiDiscIndex ? index - this.options.multiDiscIndex : 0;
      if (delta === 0) return;
      const requestedRom = multiDiscRom.get(index);
      if (requestedRom) {
        const requestedResolvableFile = await this.options.createResolvableFile(requestedRom);
        if (!requestedResolvableFile) return;
        await this.fs.writeFile(path.join(EmulatorFileSystem.contentDirectory, requestedResolvableFile.name), requestedResolvableFile);
        multiDiscRom.delete(index);
      }
      this.sendCommand("DISK_EJECT_TOGGLE");
      while (delta !== 0) if (delta > 0) {
        this.sendCommand("DISK_NEXT");
        delta -= 1;
      } else {
        this.sendCommand("DISK_PREV");
        delta += 1;
      }
      this.sendCommand("DISK_EJECT_TOGGLE");
      this.options.multiDiscIndex = index;
    }
    clearStateFile() {
      try {
        this.fs.unlink(this.stateFilePath);
        this.fs.unlink(this.stateThumbnailFilePath);
      } catch {
      }
    }
    fireKeyboardEvent(type, code) {
      const { JSEvents } = this.getEmscripten();
      for (const { eventListenerFunc, eventTypeString } of JSEvents.eventHandlers) if (eventTypeString === type) try {
        eventListenerFunc({
          code,
          target: this.options.element
        });
      } catch {
      }
    }
    getCurrentRetroarchConfig() {
      const configContent = this.fs.readFile(EmulatorFileSystem.configPath);
      return ini.parse(configContent);
    }
    getElementSize() {
      const { element, size } = this.options;
      return !size || size === "auto" ? {
        height: element.offsetHeight,
        width: element.offsetWidth
      } : size;
    }
    getKeyboardCode(button, player = 1) {
      const stats = this.fs.stat(EmulatorFileSystem.configPath);
      const currentMtime = stats ? stats.mtime.getTime() : 0;
      if (!this.cachedKeyboardCodes || currentMtime > this.cachedRetroarchConfigMtime) {
        const config = this.getCurrentRetroarchConfig();
        this.cachedKeyboardCodes = /* @__PURE__ */ new Map();
        this.cachedRetroarchConfigMtime = currentMtime;
        for (const configKey in config) if (configKey.startsWith("input_player")) this.cachedKeyboardCodes.set(configKey, config[configKey]);
      }
      const configName = `input_player${player}_${button}`;
      const key = this.cachedKeyboardCodes.get(configName);
      if (!key || key === "nul") return;
      const { length } = key;
      if (length === 1) return `Key${key.toUpperCase()}`;
      if (key.startsWith("f") && (length === 2 || length === 3)) return key.toUpperCase();
      if (length === 4 && key.startsWith("num")) return `Numpad${key.at(-1)}`;
      if (length === 7 && key.startsWith("keypad")) return `Digit${key.at(-1)}`;
      return keyboardCodeMap[key] || "";
    }
    guessScreenshotFileName() {
      const date = /* @__PURE__ */ new Date();
      const dateString = `${date.getFullYear() % 1e3}${padZero(date.getMonth() + 1)}${padZero(date.getDate())}-${padZero(date.getHours())}${padZero(date.getMinutes())}${padZero(date.getSeconds())}`;
      return `${this.romBaseName}-${dateString}.png`;
    }
    keyboardDown(code) {
      this.fireKeyboardEvent("keydown", code);
    }
    async keyboardPress(code, time = 100) {
      this.keyboardDown(code);
      await delay(time);
      this.keyboardUp(code);
    }
    keyboardUp(code) {
      this.fireKeyboardEvent("keyup", code);
    }
    postRun() {
      this.resize(this.canvasInitialSize);
      for (const gamepad of navigator.getGamepads?.() ?? []) if (gamepad) globalThis.dispatchEvent(new GamepadEvent("gamepadconnected", { gamepad }));
      this.updateKeyboardEventHandlers();
      if (this.enabledCheats.length > 0) this.syncCheats();
    }
    recordGlobalDOMEventListeners() {
      for (const eventTarget of [globalThis, document]) eventTarget.addEventListener = (...args) => {
        const [type, listener] = args;
        const value = this.globalDOMEventListeners.get(eventTarget) || {};
        value[type] = listener;
        this.globalDOMEventListeners.set(eventTarget, value);
        return EventTarget.prototype.addEventListener.apply(eventTarget, args);
      };
    }
    removeGlobalDOMEventListeners() {
      for (const [eventTarget, eventListeners] of this.globalDOMEventListeners) for (const eventType in eventListeners) {
        const listener = eventListeners[eventType];
        eventTarget.removeEventListener(eventType, listener);
      }
    }
    async runEventListeners(event) {
      const { [event]: eventListeners } = this.eventListeners;
      for (const eventListener of eventListeners) await eventListener();
    }
    runMain() {
      checkIsAborted(this.options.signal);
      const { Module } = this.getEmscripten();
      const raArgs = Module.arguments || [];
      const { rom, signal } = this.options;
      if (!Module.arguments && rom.length > 0) {
        const [{ name }] = rom;
        raArgs.push(path.join(EmulatorFileSystem.contentDirectory, name));
      }
      raArgs.push("-c", EmulatorFileSystem.configPath);
      installSetImmediatePolyfill();
      this.recordGlobalDOMEventListeners();
      if (this.options.multiDisc) this.options.multiDiscIndex = 1;
      Module.callMain(raArgs);
      for (const [eventTarget] of this.globalDOMEventListeners) delete eventTarget.addEventListener;
      signal?.addEventListener("abort", () => {
        this.exit();
      });
      this.gameStatus = "running";
      this.postRun();
    }
    setCheatsEnabled(target, enabled) {
      const indexes = resolveCheatTargets(this.options.cheats, target);
      if (indexes.length === 0) return false;
      for (const index of indexes) this.options.cheats[index].enabled = enabled;
      return this.syncCheats();
    }
    async setupEmscripten() {
      const { core, element, emscriptenModule, onLog } = this.options;
      const { js, name, wasm } = core;
      const { locateFile } = emscriptenModule;
      const blobJs = (() => {
        try {
          return js.getBlob();
        } catch {
        }
      })();
      const blobWasm = (() => {
        try {
          return wasm.getBlob();
        } catch {
        }
      })();
      if (blobJs !== void 0 && this.blobUrlJs === void 0) this.blobUrlJs = URL.createObjectURL(blobJs);
      if (blobWasm !== void 0 && this.blobUrlWasm === void 0) this.blobUrlWasm = URL.createObjectURL(blobWasm);
      const initialModule = getEmscriptenModuleOverrides({
        canvas: element,
        preRun: [],
        wasmBinary: await wasm.getArrayBuffer(),
        ...blobJs === void 0 ? {} : { mainScriptUrlOrBlob: blobJs },
        ...emscriptenModule,
        locateFile: (url, scriptDirectory) => {
          if (this.blobUrlJs !== void 0 && url === `${name}_libretro.js`) return this.blobUrlJs;
          if (this.blobUrlWasm !== void 0 && url === `${name}_libretro.wasm`) return this.blobUrlWasm;
          if (typeof locateFile === "function") return locateFile(url, scriptDirectory);
          return scriptDirectory + url;
        }
      }, { onLog });
      initialModule.preRun?.push(() => {
        if (typeof initialModule.FS.init === "function") initialModule.FS.init(() => this.stdin());
      });
      const { getEmscripten } = await importCoreJsAsESM(core);
      checkIsAborted(this.options.signal);
      const emscripten = await getEmscripten({ Module: initialModule });
      checkIsAborted(this.options.signal);
      const Module = emscripten.Module ?? emscripten;
      this.emscripten = {
        ...emscripten,
        Module
      };
      await Module.monitorRunDependencies();
      checkIsAborted(this.options.signal);
    }
    async setupFileSystem() {
      const { Module } = this.getEmscripten();
      const { bios, rom, signal, sram, state } = this.options;
      for (const { name } of bios) if (!name) throw new Error("file name is required for bios");
      const fileSystem = await EmulatorFileSystem.create({
        emscriptenModule: Module,
        signal
      });
      this.fileSystem = fileSystem;
      if (state) this.fs.mkdirTree(this.stateFileDirectory);
      if (sram) this.fs.mkdirTree(this.sramFileDirectory);
      const filePromises = [...rom.map((file) => this.fs.writeFile(path.join(EmulatorFileSystem.contentDirectory, file.name), file)), ...bios.map((file) => this.fs.writeFile(path.join(EmulatorFileSystem.systemDirectory, file.name), file))];
      if (state) filePromises.push(this.fs.writeFile(`${this.stateFilePath}.auto`, state));
      if (sram) filePromises.push(this.fs.writeFile(this.sramFilePath, sram));
      await Promise.all(filePromises);
      checkIsAborted(signal);
      await this.setupRaConfigFiles();
      checkIsAborted(this.options.signal);
    }
    async setupRaConfigFiles() {
      await this.fs.writeIni(EmulatorFileSystem.configPath, this.options.retroarchConfig);
      await this.fs.writeIni(EmulatorFileSystem.coreConfigPath, this.options.retroarchCoreConfig);
      await this.setupRaShaderFiles();
    }
    async setupRaShaderFiles() {
      const { shader } = this.options;
      if (shader.length === 0) return;
      const glslpFiles = shader.filter((file) => file.name.endsWith(".glslp"));
      if (glslpFiles.length === 0) return;
      for (const { name } of shader) if (!name) throw new Error("file name is required for shader");
      const globalGlslpContent = glslpFiles.map((file) => `#reference "${path.join(EmulatorFileSystem.shaderDirectory, file.name)}"`).join("\n");
      await this.fs.writeFile(path.join(EmulatorFileSystem.configDirectory, "global.glslp"), globalGlslpContent);
      await Promise.all(shader.map(async (resolvable) => {
        const directory = resolvable.extension === ".glslp" ? EmulatorFileSystem.shaderDirectory : path.join(EmulatorFileSystem.shaderDirectory, "shaders");
        await this.fs.writeFile(path.join(directory, resolvable.name), resolvable);
      }));
    }
    stdin() {
      const { messageQueue } = this;
      while (messageQueue.length > 0) {
        const msg = messageQueue[0][0];
        const index = messageQueue[0][1];
        if (index >= msg.length) messageQueue.shift();
        else {
          messageQueue[0][1] = index + 1;
          return msg[index];
        }
      }
      return null;
    }
    /**
    * Rebuilds RetroArch's cheat list so that it contains exactly the enabled cheats.
    * Rebuilding, instead of toggling individual cheats, keeps `this.options.cheats` the only source of truth,
    * and avoids `cmd_cheat_toggle_index`, which flips a cheat's state rather than setting it.
    */
    syncCheats() {
      const { Module } = this.getEmscripten();
      if (!("_cmd_cheat_realloc" in Module)) return false;
      if (this.gameStatus === "initial") return true;
      const { _cmd_cheat_apply_cheats: applyCheats, _cmd_cheat_realloc: realloc, _cmd_cheat_set_code: setCode, _free: free } = Module;
      const { enabledCheats } = this;
      realloc(0);
      realloc(Math.max(enabledCheats.length, 1));
      for (const [index, { code }] of enabledCheats.entries()) {
        const pointer = Module.stringToNewUTF8(code);
        setCode(index, pointer);
        free(pointer);
      }
      applyCheats();
      if (enabledCheats.length === 0) realloc(0);
      return true;
    }
    updateKeyboardEventHandlers() {
      const { JSEvents } = this.getEmscripten();
      const { element, respondToGlobalEvents } = this.options;
      if (!respondToGlobalEvents) {
        if (!element.getAttribute("tabindex")) element.tabIndex = -1;
        element.focus();
        element.addEventListener("click", () => {
          element.focus();
        });
      }
      const keyboardEvents = /* @__PURE__ */ new Set([
        "keydown",
        "keypress",
        "keyup"
      ]);
      const globalKeyboardEventHandlers = JSEvents.eventHandlers.filter(({ eventTypeString, target }) => keyboardEvents.has(eventTypeString) && (target === document || target === element));
      for (const globalKeyboardEventHandler of globalKeyboardEventHandlers) {
        const { eventTypeString, handlerFunc, target } = globalKeyboardEventHandler;
        JSEvents.registerOrRemoveHandler({
          eventTypeString,
          target
        });
        JSEvents.registerOrRemoveHandler({
          ...globalKeyboardEventHandler,
          handlerFunc: (...args) => {
            const [event] = args;
            const target2 = event?.target;
            if (respondToGlobalEvents ? !isInteractable(target2) : target2 === element) handlerFunc(...args);
          },
          target: respondToGlobalEvents ? document : element
        });
      }
    }
  };
  var Nostalgist = class Nostalgist2 {
    static Nostalgist = Nostalgist2;
    static vendors = vendors;
    emulator;
    emulatorOptions;
    options;
    constructor(options) {
      const mergedOptions = {};
      merge(mergedOptions, getGlobalOptions(), options);
      this.options = mergedOptions;
    }
    static clearCache() {
      EmulatorOptions.resetCacheStore();
    }
    /**
    * Update the global options for `Nostalgist`, so everytime the `Nostalgist.launch` method or shortcuts like `Nostalgist.nes` is called, the default options specified here will be used.
    *
    * You may want to specify how to resolve ROMs and RetroArch cores here.
    *
    * @see {@link https://nostalgist.js.org/apis/configure/}
    *
    * @example
    * ```js
    * Nostalgist.configure({
    *   resolveRom({ file }) {
    *     return `https://example.com/roms/${file}`
    *   },
    *   // other configuation can also be specified here
    * })
    * ```
    */
    static configure(options) {
      updateGlobalOptions(options);
    }
    /**
    * A shortcut method for Nostalgist.launch method, with some additional default options for GB emulation.
    *
    * It will use mgba as the default core for emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/gb/}
    */
    static async gb(options) {
      return await Nostalgist2.launchSystem("gb", options);
    }
    /**
    * A shortcut method for Nostalgist.launch method, with some additional default options for GBA emulation.
    *
    * It will use mgba as the default core for emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/gba/}
    */
    static async gba(options) {
      return await Nostalgist2.launchSystem("gba", options);
    }
    /**
    * A shortcut method for Nostalgist.launch method, with some additional default options for GBC emulation.
    *
    * It will use mgba as the default core for emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/gbc/}
    */
    static async gbc(options) {
      return await Nostalgist2.launchSystem("gbc", options);
    }
    /**
    * Launch an emulator and return a `Promise` of the instance of the emulator.
    *
    * @see {@link https://nostalgist.js.org/apis/launch/}
    *
    * @example
    * A simple example:
    * ```js
    * const nostalgist = await Nostalgist.launch({
    *   core: 'fceumm',
    *   rom: 'flappybird.nes',
    * })
    * ```
    *
    * @example
    * A more complex one:
    * ```js
    * const nostalgist = await Nostalgist.launch({
    *   element: document.querySelector('.emulator-canvas'),
    *   core: 'fbneo',
    *   rom: ['mslug.zip'],
    *   bios: ['neogeo.zip'],
    *   retroarchConfig: {
    *     rewind_enable: true,
    *     savestate_thumbnail_enable: true,
    *   }
    *   runEmulatorManually: false,
    *   resolveCoreJs(core) {
    *     return `https://example.com/core/${core}_libretro.js`
    *   },
    *   resolveCoreWasm(core) {
    *     return `https://example.com/core/${core}_libretro.wasm`
    *   },
    *   resolveRom(file) {
    *     return `https://example.com/roms/${file}`
    *   },
    *   resolveBios(bios) {
    *     return `https://example.com/system/${bios}`
    *   },
    * })
    * ```
    */
    static async launch(options) {
      const nostalgist = new Nostalgist2(options);
      await nostalgist.load();
      return nostalgist;
    }
    /**
    * A shortcut method for Nostalgist.launch method, with some additional default options for Sega Genesis / Megadrive emulation.
    *
    * It will use genesis_plus_gx as the default core for emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/megadrive/}
    */
    static async megadrive(options) {
      return await Nostalgist2.launchSystem("megadrive", options);
    }
    /**
    * A shortcut method for Nostalgist.launch method, with some additional default options for NES emulation.
    *
    * It will use fceumm as the default core for emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/nes/}
    */
    static async nes(options) {
      return await Nostalgist2.launchSystem("nes", options);
    }
    static async prepare(options) {
      const nostalgist = new Nostalgist2({
        ...options,
        runEmulatorManually: true
      });
      await nostalgist.load();
      return nostalgist;
    }
    /**
    * Reset the global configuation set by `Nostalgist.configure` to default.
    *
    * @see {@link https://nostalgist.js.org/apis/reset-to-default/}
    */
    static resetToDefault() {
      resetGlobalOptions();
    }
    /**
    * A shortcut method for Nostalgist.launch method, with some additional default options for SNES emulation.
    *
    * It will use snes9x as the default core for emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/snes/}
    */
    static async snes(options) {
      return await Nostalgist2.launchSystem("snes", options);
    }
    static async launchSystem(system, options) {
      const optionsResult = await getResult(options);
      const launchOptions = isResolvableFileInput(optionsResult) ? { rom: optionsResult } : optionsResult;
      return await Nostalgist2.launch({
        ...launchOptions,
        core: systemCoreMap[system]
      });
    }
    /**
    * Add a cheat. Cheats are added disabled, so `enabled` needs to be set for the cheat to be applied right
    * away, or `enableCheat` needs to be called later.
    *
    * Returns whether the cheats could be applied, which is `false` when the core does not support cheats.
    *
    * @see {@link https://nostalgist.js.org/apis/add-cheat/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('contra.nes')
    *
    * nostalgist.addCheat({ code: '00AE:41', description: 'Totally Invincible P1', enabled: true })
    * ```
    */
    addCheat(cheat) {
      return this.getEmulator().addCheat(cheat);
    }
    /**
    * Remove every cheat, and stop applying them.
    *
    * Returns whether the cheats could be applied, which is `false` when the core does not support cheats.
    *
    * @see {@link https://nostalgist.js.org/apis/clear-cheats/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('contra.nes')
    *
    * nostalgist.clearCheats()
    * ```
    */
    clearCheats() {
      return this.getEmulator().clearCheats();
    }
    /**
    * Stop applying a cheat, without removing it.
    *
    * The cheat can be pointed at by its index, its description, or its code.
    * If more than one cheat matches, all of them are disabled.
    *
    * Returns whether the cheats could be applied, which is `false` when no cheat matches the target, or when
    * the core does not support cheats.
    *
    * @see {@link https://nostalgist.js.org/apis/disable-cheat/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('contra.nes')
    *
    * nostalgist.disableCheat('Totally Invincible P1')
    * ```
    */
    disableCheat(target) {
      return this.getEmulator().disableCheat(target);
    }
    /**
    * Apply a cheat that has been added but is not enabled.
    *
    * The cheat can be pointed at by its index, its description, or its code.
    * If more than one cheat matches, all of them are enabled.
    *
    * Returns whether the cheats could be applied, which is `false` when no cheat matches the target, or when
    * the core does not support cheats.
    *
    * @see {@link https://nostalgist.js.org/apis/enable-cheat/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('contra.nes')
    *
    * await nostalgist.loadCheats(cheatFile)
    * nostalgist.enableCheat('Totally Invincible P1')
    * ```
    */
    enableCheat(target) {
      return this.getEmulator().enableCheat(target);
    }
    /**
    * Exit the current running game and the emulator. Remove the canvas element used by the emulator if needed.
    *
    * @see {@link https://nostalgist.js.org/apis/exit/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.exit()
    * ```
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * // the canvas element will not be removed
    * nostalgist.exit({ removeCanvas: false })
    * ```
    */
    exit({ removeCanvas = true } = {}) {
      this.getEmulator().exit();
      if (removeCanvas) this.getCanvas().remove();
    }
    /**
    * Get the canvas DOM element that the current emulator is using.
    *
    * @see {@link https://nostalgist.js.org/apis/get-canvas/}
    */
    getCanvas() {
      return this.getEmulatorOptions().element;
    }
    /**
    * Get the cheats that have been added, in the order they were added.
    *
    * The index of a cheat here is the index that `enableCheat` and `disableCheat` accept. It's not related to
    * the index RetroArch uses internally, which only counts the enabled ones.
    *
    * @see {@link https://nostalgist.js.org/apis/get-cheats/}
    */
    getCheats() {
      return this.getEmulator().getCheats();
    }
    /**
    * Get the Emscripten object exposed by RetroArch.
    *
    * @see {@link https://nostalgist.js.org/apis/get-emscripten-module/}
    */
    getEmscripten() {
      return this.getEmulator().getEmscripten();
    }
    /**
    * Get the Emscripten AL object exposed by RetroArch.
    *
    * @see {@link https://nostalgist.js.org/apis/get-emscripten-module/}
    */
    getEmscriptenAL() {
      return this.getEmulator().getEmscripten().AL;
    }
    /**
    * Get the Emscripten FS object of the current running emulator.
    *
    * @see {@link https://nostalgist.js.org/apis/get-emscripten-fs/}
    */
    getEmscriptenFS() {
      return this.getEmulator().getEmscripten().Module.FS;
    }
    /**
    * Get the Emscripten Module object of the current running emulator.
    *
    * @see {@link https://nostalgist.js.org/apis/get-emscripten-module/}
    */
    getEmscriptenModule() {
      return this.getEmulator().getEmscripten().Module;
    }
    getEmulator() {
      const { emulator } = this;
      if (!emulator) throw new Error("emulator is not ready");
      return emulator;
    }
    getEmulatorOptions() {
      if (!this.emulatorOptions) throw new Error("emulator options are not ready");
      return this.emulatorOptions;
    }
    getOptions() {
      return this.options;
    }
    /**
    * Get the status of current emulation.
    *
    * @see {@link https://nostalgist.js.org/apis/get-status/}
    *
    * @returns One of 'initial' | 'paused' | 'running' | 'terminated'
    * @example
    * ```js
    * const nostalgist = await Nostalgist.prepare('flappybird.nes')
    * console.log(nostalgist.getStatus()) // 'initial'
    
    * await nostalgist.launch()
    * console.log(nostalgist.getStatus()) // 'running'
    
    * await nostalgist.pause()
    * console.log(nostalgist.getStatus()) // 'paused'
    
    * nostalgist.exit()
    * console.log(nostalgist.getStatus()) // 'terminated'
    * ```
    */
    getStatus() {
      return this.getEmulator().getStatus();
    }
    /**
    * Launch the emulator, if it's not launched, because of the launch option `runEmulatorManually` being set to `true`.
    * @deprecated Use the `start` method instead.
    * @see {@link https://nostalgist.js.org/apis/launch-emulator/}
    */
    async launchEmulator() {
      return await this.start();
    }
    /**
    * Replace the current cheats with the ones described by a
    * [RetroArch cheat file](https://github.com/libretro/libretro-database/tree/master/cht).
    *
    * The file can be passed as its content, or as anything else that is a
    * [resolvable file](https://nostalgist.js.org/apis/resolvable-file), like a url or a `File` object.
    *
    * Bear in mind that these files tend to mark every cheat as disabled, so `enableCheat` will likely be
    * needed afterwards.
    *
    * @see {@link https://nostalgist.js.org/apis/load-cheats/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('contra.nes')
    *
    * await nostalgist.loadCheats('https://example.com/cheats/Contra (USA).cht')
    * nostalgist.enableCheat('Infinite Lives P2')
    * ```
    */
    async loadCheats(file) {
      const resolvable = await ResolvableFile.create(file);
      return this.setCheats(parseCheatFile(await resolvable.getText()));
    }
    /**
    * Load a state for the current running emulator and game.
    *
    * @see {@link https://nostalgist.js.org/apis/load-state/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * // save the state
    * const { state } = await nostalgist.saveState()
    *
    * // load the state
    * await nostalgist.loadState(state)
    * ```
    */
    async loadState(state) {
      const resolvable = await ResolvableFile.create(state);
      await this.getEmulator().loadState(resolvable);
    }
    /**
    * Pause the current running game.
    *
    * @see {@link https://nostalgist.js.org/apis/pause/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.pause()
    * ```
    */
    pause() {
      this.getEmulator().pause();
    }
    /**
    * Press a button and then release it programmatically. Analog Joysticks are not supported by now.
    *
    * @see {@link https://nostalgist.js.org/apis/press/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * await nostalgist.press('start')
    * ```
    */
    async press(options) {
      const emulator = this.getEmulator();
      await (typeof options === "string" ? emulator.press(options) : emulator.press(options.button, options.player, options.time));
    }
    /**
    * Press a button programmatically. Analog Joysticks are not supported by now.
    *
    * @see {@link https://nostalgist.js.org/apis/press-down/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.pressDown('start')
    * ```
    */
    pressDown(options) {
      const emulator = this.getEmulator();
      if (typeof options === "string") return emulator.pressDown(options);
      return emulator.pressDown(options.button, options.player);
    }
    /**
    * Release it programmatically. Analog Joysticks are not supported by now.
    *
    * @see {@link https://nostalgist.js.org/apis/press-up/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.pressUp('start')
    * ```
    */
    pressUp(options) {
      const emulator = this.getEmulator();
      if (typeof options === "string") return emulator.pressUp(options);
      return emulator.pressUp(options.button, options.player);
    }
    /**
    * Resize the canvas element of the emulator.
    *
    * @see {@link https://nostalgist.js.org/apis/resize/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.resize({ width: 1000, height: 800 })
    * ```
    */
    resize(size) {
      return this.getEmulator().resize(size);
    }
    /**
    * Restart the current running game.
    *
    * @see {@link https://nostalgist.js.org/apis/restart/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.restart()
    * ```
    */
    restart() {
      this.getEmulator().restart();
    }
    /**
    * Resume the current running game, if it has been paused by `pause`.
    *
    * @see {@link https://nostalgist.js.org/apis/resume/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.pause()
    * await new Promise(resolve => setTimeout(resolve, 1000))
    * nostalgist.resume()
    * ```
    */
    resume() {
      this.getEmulator().resume();
    }
    /**
    * Save the SRAM of the current running game.
    *
    * @see {@link https://nostalgist.js.org/apis/save-sram/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * const sram = await nostalgist.saveSRAM()
    * ```
    */
    async saveSRAM() {
      return await this.getEmulator().saveSRAM();
    }
    /**
    * Save the state of the current running game.
    *
    * @see {@link https://nostalgist.js.org/apis/save-state/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * // save the state
    * const { state } = await nostalgist.saveState()
    *
    * // load the state
    * await nostalgist.loadState(state)
    * ```
    * @returns
    * A Promise of the state of the current running game.
    *
    * Its type is like `Promise<{ state: Blob, thumbnail: Blob | undefined }>`.
    *
    * If RetroArch is launched with the option `savestate_thumbnail_enable` set to `true`, which is the default value inside Nostalgist.js, then the `thumbnail` will be a `Blob`. Otherwise the `thumbnail` will be `undefined`.
    */
    async saveState() {
      return await this.getEmulator().saveState();
    }
    /**
    * Take a screenshot for the current running game.
    *
    * @see {@link https://nostalgist.js.org/apis/screenshot/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * const blob = await nostalgist.screenshot()
    * ```
    */
    async screenshot() {
      return await this.getEmulator().screenshot();
    }
    /**
    * Send a command to RetroArch.
    * The commands are listed here: https://docs.libretro.com/development/retroarch/network-control-interface/#commands .
    * But not all of them are supported inside a browser.
    *
    * @see {@link https://nostalgist.js.org/apis/send-command/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('flappybird.nes')
    *
    * nostalgist.sendCommand('FAST_FORWARD')
    * ```
    */
    sendCommand(command) {
      return this.getEmulator().sendCommand(command);
    }
    /**
    * Replace every cheat with the given ones, and apply the enabled ones.
    *
    * Returns whether the cheats could be applied, which is `false` when the core does not support cheats.
    *
    * @see {@link https://nostalgist.js.org/apis/set-cheats/}
    *
    * @example
    * ```js
    * const nostalgist = await Nostalgist.nes('contra.nes')
    *
    * nostalgist.setCheats(['SXIOPO', { code: '0033:09', description: 'Infinite Lives P2' }])
    * ```
    */
    setCheats(cheats) {
      return this.getEmulator().setCheats(cheats);
    }
    /**
    * Start the emulator if it's not started because of the instance is returned by `Nostalgist.prepare` rather than `Nostalgist.launch`, or the option `runEmulatorManually` for `Nostalgist.launch` being set to `true`.
    *
    * @see {@link https://nostalgist.js.org/apis/start/}
    */
    async start() {
      return await this.getEmulator().launch();
    }
    /**
    *  Switch to a different disc in a multi-disc game. This method will load, if necessary, the needed disc to Emscripten filesystem and then send the needed commands to RetroArch.
    *  Disc index starts at 1.
    *  
    *  @param  index - The index of the disc to switch to. Starts at 1.
    *  @returns  A Promise that resolves when the disc switch is complete.
    * 
    *  @example - switch to disc 2 in a multi-disc game
    * ```js
    * nostalgist = await Nostalgist.launch({
    core: 'pcsx_rearmed',      
    rom: ['./disc.m3u', './disc01.chd', './disc02.chd', './disc03.chd', './disc04.chd'],
    })
    *     
    * nostalgist.switchDisc(2)
    * ```
    
    */
    async switchDisc(index) {
      return await this.getEmulator().switchDisc(index);
    }
    /**
    * Load options and then launch corresponding emulator if should
    */
    async load() {
      this.emulatorOptions = await EmulatorOptions.create(this.options);
      checkIsAborted(this.options.signal);
      if (this.options.setupEmulatorManually) return;
      await this.setupEmulator();
      if (this.options.runEmulatorManually) return;
      await this.start();
    }
    async setupEmulator() {
      const emulatorOptions = this.getEmulatorOptions();
      this.emulator = new Emulator(emulatorOptions);
      this.emulator.on("onLaunch", () => this.options.onLaunch?.(this)).on("beforeLaunch", () => this.options.beforeLaunch?.(this));
      await this.emulator.setup();
    }
  };

  // dsh-game-center/src/game-data.js
  var SYSTEMS = Object.freeze({
    snes: {
      id: "snes",
      label: "SFC / SNES",
      mark: "SFC",
      core: "snes9x",
      extensions: ["sfc", "smc", "fig", "swc"],
      aspect: "4 / 3",
      ratio: 4 / 3,
      colors: ["#5367ee", "#9f55d7"]
    },
    nes: {
      id: "nes",
      label: "FC / NES",
      mark: "FC",
      core: "fceumm",
      extensions: ["nes", "unf"],
      aspect: "4 / 3",
      ratio: 4 / 3,
      colors: ["#d94f5c", "#ee8b45"]
    },
    gba: {
      id: "gba",
      label: "GBA",
      mark: "GBA",
      core: "mgba",
      extensions: ["gba"],
      aspect: "3 / 2",
      ratio: 3 / 2,
      colors: ["#5654d9", "#429fd5"]
    },
    gb: {
      id: "gb",
      label: "GB / GBC",
      mark: "GB",
      core: "gambatte",
      extensions: ["gb", "gbc", "dmg"],
      aspect: "10 / 9",
      ratio: 10 / 9,
      colors: ["#5b7745", "#9ca753"]
    },
    md: {
      id: "md",
      label: "MD / Genesis",
      mark: "MD",
      core: "genesis_plus_gx",
      extensions: ["md", "gen", "smd", "bin"],
      aspect: "4 / 3",
      ratio: 4 / 3,
      colors: ["#167a88", "#3850b3"]
    },
    psx: {
      id: "psx",
      label: "PS1 / PlayStation",
      mark: "PS1",
      core: "pcsx_rearmed",
      extensions: ["cue", "chd", "iso", "pbp", "img"],
      aspect: "4 / 3",
      ratio: 4 / 3,
      colors: ["#5962d8", "#3d4499"]
    },
    n64: {
      id: "n64",
      label: "N64 / Nintendo 64",
      mark: "N64",
      core: "mupen64plus_next",
      extensions: ["z64", "n64", "v64"],
      aspect: "4 / 3",
      ratio: 4 / 3,
      colors: ["#5e3bb2", "#2c76c9"],
      modernState: true
    },
    nds: {
      id: "nds",
      label: "NDS / Nintendo DS",
      mark: "NDS",
      core: "desmume2015",
      extensions: ["nds"],
      aspect: "2 / 3",
      ratio: 2 / 3,
      colors: ["#7b849e", "#2c6cc9"],
      modernState: true
    },
    sms: {
      id: "sms",
      label: "SMS / Master System",
      mark: "SMS",
      core: "genesis_plus_gx",
      extensions: ["sms"],
      aspect: "4 / 3",
      ratio: 4 / 3,
      colors: ["#b53c52", "#e4a044"]
    },
    gg: {
      id: "gg",
      label: "GG / Game Gear",
      mark: "GG",
      core: "genesis_plus_gx",
      extensions: ["gg"],
      aspect: "10 / 9",
      ratio: 10 / 9,
      colors: ["#2d6d8a", "#7a56c0"]
    }
  });
  var SYSTEM_LIST = Object.freeze(Object.values(SYSTEMS));
  var EXTENSION_TO_SYSTEM = /* @__PURE__ */ new Map();
  for (const system of SYSTEM_LIST) {
    for (const extension of system.extensions) EXTENSION_TO_SYSTEM.set(extension, system.id);
  }
  var MAX_ROM_BYTES = 512 * 1024 * 1024;
  var ACCEPTED_EXTENSIONS = [...EXTENSION_TO_SYSTEM.keys()].map((extension) => `.${extension}`);
  var FILE_INPUT_ACCEPT = ACCEPTED_EXTENSIONS.join(",");
  function extensionOf(fileName) {
    const dot = fileName.lastIndexOf(".");
    return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
  }
  function detectSystem(fileName) {
    const id2 = EXTENSION_TO_SYSTEM.get(extensionOf(fileName));
    return id2 ? SYSTEMS[id2] : null;
  }
  function detectPlayStationImage(bytes, totalSize = bytes.byteLength) {
    const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const textAt = (offset, text) => {
      if (offset < 0 || offset + text.length > view.length) return false;
      for (let i2 = 0; i2 < text.length; i2 += 1) {
        if (view[offset + i2] !== text.charCodeAt(i2)) return false;
      }
      return true;
    };
    const rawDataOffset = 16 * 2352 + 24;
    if (totalSize % 2352 === 0 && view[15] !== void 0 && textAt(rawDataOffset + 1, "CD001") && textAt(rawDataOffset + 8, "PLAYSTATION")) {
      return { kind: "raw", mode: view[15] === 1 ? "MODE1/2352" : "MODE2/2352" };
    }
    const isoDataOffset = 16 * 2048;
    if (totalSize % 2048 === 0 && textAt(isoDataOffset + 1, "CD001") && textAt(isoDataOffset + 8, "PLAYSTATION")) {
      return { kind: "iso", mode: "MODE1/2048" };
    }
    return null;
  }
  function systemOf(game) {
    return SYSTEMS[game.system] ?? null;
  }
  var CONTROLS = Object.freeze({
    snes: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlB" },
      { keys: ["X"], nameKey: "controlA" },
      { keys: ["A"], nameKey: "controlY" },
      { keys: ["S"], nameKey: "controlX" },
      { keys: ["Q"], nameKey: "controlL" },
      { keys: ["W"], nameKey: "controlR" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    nes: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlB" },
      { keys: ["X"], nameKey: "controlA" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    gba: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlB" },
      { keys: ["X"], nameKey: "controlA" },
      { keys: ["Q"], nameKey: "controlL" },
      { keys: ["W"], nameKey: "controlR" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    gb: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlB" },
      { keys: ["X"], nameKey: "controlA" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    md: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["A"], nameKey: "controlMdA" },
      { keys: ["Z"], nameKey: "controlMdB" },
      { keys: ["X"], nameKey: "controlMdC" },
      { keys: ["S"], nameKey: "controlMdY" },
      { keys: ["Q"], nameKey: "controlMdX" },
      { keys: ["W"], nameKey: "controlMdZ" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    psx: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["X"], nameKey: "controlCross" },
      { keys: ["Z"], nameKey: "controlCircle" },
      { keys: ["S"], nameKey: "controlSquare" },
      { keys: ["A"], nameKey: "controlTriangle" },
      { keys: ["Q"], nameKey: "controlL1" },
      { keys: ["W"], nameKey: "controlR1" },
      { keys: ["E"], nameKey: "controlL2" },
      { keys: ["C"], nameKey: "controlR2" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    n64: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlStick" },
      { keys: ["Z"], nameKey: "controlN64A" },
      { keys: ["A"], nameKey: "controlN64B" },
      { keys: ["E"], nameKey: "controlN64Z" },
      { keys: ["Q"], nameKey: "controlL" },
      { keys: ["W"], nameKey: "controlR" },
      { keys: ["I"], nameKey: "controlCUp" },
      { keys: ["K"], nameKey: "controlCDown" },
      { keys: ["J"], nameKey: "controlCLeft" },
      { keys: ["L"], nameKey: "controlCRight" },
      { keys: ["Enter"], nameKey: "controlStart" }
    ],
    nds: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlB" },
      { keys: ["X"], nameKey: "controlA" },
      { keys: ["Q"], nameKey: "controlL" },
      { keys: ["W"], nameKey: "controlR" },
      { keys: ["Enter"], nameKey: "controlStart" },
      { keys: ["Right Shift"], nameKey: "controlSelect" }
    ],
    sms: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlButton1" },
      { keys: ["X"], nameKey: "controlButton2" },
      { keys: ["Enter"], nameKey: "controlStart" }
    ],
    gg: [
      { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], nameKey: "controlDpad" },
      { keys: ["Z"], nameKey: "controlButton1" },
      { keys: ["X"], nameKey: "controlButton2" },
      { keys: ["Enter"], nameKey: "controlStart" }
    ]
  });
  var SAMPLE_GAME = Object.freeze({
    id: "sample:baby-beatdown",
    name: "Baby Beatdown",
    fileName: "baby-beatdown.sfc",
    system: "snes",
    sample: true,
    sourceUrl: "https://github.com/brandon-dacrib/baby-beatdown",
    license: "GPL-3.0"
  });

  // dsh-game-center/src/storage.js
  var DB_NAME = "dsh-game-center";
  var DB_VERSION = 1;
  var GAMES = "games";
  var ROMS = "roms";
  var SAVES = "saves";
  var dbPromise = null;
  function openDatabase() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB is not available in this browser context"));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(GAMES)) {
          db.createObjectStore(GAMES, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(ROMS)) {
          db.createObjectStore(ROMS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(SAVES)) {
          const saves = db.createObjectStore(SAVES, { keyPath: "key" });
          saves.createIndex("gameId", "gameId", { unique: false });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => reject(request.error || new Error("Could not open the local game library"));
    }).catch((error) => {
      dbPromise = null;
      throw error;
    });
    return dbPromise;
  }
  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("IndexedDB request failed"));
    });
  }
  function withTransaction(storeNames, mode, body) {
    return openDatabase().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(storeNames, mode);
      let result;
      let settled = false;
      tx.oncomplete = () => {
        if (!settled) {
          settled = true;
          resolve(result);
        }
      };
      tx.onerror = () => {
        if (!settled) {
          settled = true;
          reject(tx.error || new Error("IndexedDB transaction failed"));
        }
      };
      tx.onabort = () => {
        if (!settled) {
          settled = true;
          reject(tx.error || new Error("IndexedDB transaction was aborted"));
        }
      };
      Promise.resolve().then(() => body(tx)).then((value) => {
        result = value;
      }, (error) => {
        try {
          tx.abort();
        } catch {
        }
        if (!settled) {
          settled = true;
          reject(error);
        }
      });
    }));
  }
  function saveKey(gameId, kind, slot) {
    if (kind === "state") return `state:${gameId}:${slot}`;
    return `${kind}:${gameId}`;
  }
  function newGameId() {
    try {
      if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
        return `game:${globalThis.crypto.randomUUID()}`;
      }
    } catch {
    }
    return `game:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  async function listGames() {
    const rows = await withTransaction([GAMES], "readonly", async (tx) => requestResult(tx.objectStore(GAMES).getAll()));
    return rows.sort((a, b) => (b.lastPlayedAt ?? b.addedAt) - (a.lastPlayedAt ?? a.addedAt));
  }
  async function getGame(gameId) {
    return withTransaction([GAMES], "readonly", async (tx) => requestResult(tx.objectStore(GAMES).get(gameId)));
  }
  async function getRom(gameId) {
    return withTransaction([ROMS], "readonly", async (tx) => requestResult(tx.objectStore(ROMS).get(gameId)));
  }
  async function addGame(game, romBytes) {
    return withTransaction([GAMES, ROMS], "readwrite", (tx) => {
      tx.objectStore(GAMES).put(game);
      tx.objectStore(ROMS).put({ id: game.id, data: romBytes });
      return true;
    });
  }
  async function addGameFiles(game, files) {
    return withTransaction([GAMES, ROMS], "readwrite", (tx) => {
      tx.objectStore(GAMES).put(game);
      tx.objectStore(ROMS).put({ id: game.id, files });
      return true;
    });
  }
  async function markGamePlayed(gameId, at = Date.now()) {
    return withTransaction([GAMES], "readwrite", async (tx) => {
      const store = tx.objectStore(GAMES);
      const game = await requestResult(store.get(gameId));
      if (!game) return null;
      const updated = { ...game, lastPlayedAt: at };
      store.put(updated);
      return updated;
    });
  }
  async function setGameCover(gameId, cover) {
    return withTransaction([GAMES], "readwrite", async (tx) => {
      const store = tx.objectStore(GAMES);
      const game = await requestResult(store.get(gameId));
      if (!game) return null;
      const updated = { ...game, cover };
      store.put(updated);
      return updated;
    });
  }
  async function deleteGame(gameId) {
    return withTransaction([GAMES, ROMS, SAVES], "readwrite", async (tx) => {
      tx.objectStore(GAMES).delete(gameId);
      tx.objectStore(ROMS).delete(gameId);
      const saves = tx.objectStore(SAVES);
      const keys = await requestResult(saves.index("gameId").getAllKeys(IDBKeyRange.only(gameId)));
      for (const key of keys) saves.delete(key);
      return true;
    });
  }
  async function getSram(gameId) {
    return withTransaction([SAVES], "readonly", async (tx) => requestResult(tx.objectStore(SAVES).get(saveKey(gameId, "sram"))));
  }
  async function putSram(gameId, data) {
    return withTransaction([SAVES], "readwrite", (tx) => {
      tx.objectStore(SAVES).put({
        key: saveKey(gameId, "sram"),
        gameId,
        kind: "sram",
        data,
        updatedAt: Date.now()
      });
      return true;
    });
  }
  async function getAutoState(gameId) {
    return withTransaction([SAVES], "readonly", async (tx) => requestResult(tx.objectStore(SAVES).get(saveKey(gameId, "auto"))));
  }
  async function putAutoState(gameId, data, thumbnail) {
    return withTransaction([SAVES], "readwrite", (tx) => {
      tx.objectStore(SAVES).put({
        key: saveKey(gameId, "auto"),
        gameId,
        kind: "auto",
        data,
        thumbnail: thumbnail ?? null,
        updatedAt: Date.now()
      });
      return true;
    });
  }
  async function listAutoGameIds() {
    const keys = await withTransaction([SAVES], "readonly", async (tx) => requestResult(tx.objectStore(SAVES).getAllKeys()));
    const ids = [];
    for (const key of keys) {
      if (typeof key === "string" && key.startsWith("auto:")) ids.push(key.slice(5));
    }
    return ids;
  }
  async function listManualStates(gameId) {
    const rows = await withTransaction([SAVES], "readonly", async (tx) => requestResult(tx.objectStore(SAVES).index("gameId").getAll(IDBKeyRange.only(gameId))));
    return rows.filter((row) => row.kind === "state").sort((a, b) => a.slot - b.slot);
  }
  async function putManualState(gameId, slot, data, thumbnail) {
    return withTransaction([SAVES], "readwrite", (tx) => {
      tx.objectStore(SAVES).put({
        key: saveKey(gameId, "state", slot),
        gameId,
        kind: "state",
        slot,
        data,
        thumbnail: thumbnail ?? null,
        updatedAt: Date.now()
      });
      return true;
    });
  }
  async function deleteManualState(gameId, slot) {
    return withTransaction([SAVES], "readwrite", (tx) => {
      tx.objectStore(SAVES).delete(saveKey(gameId, "state", slot));
      return true;
    });
  }

  // dsh-game-center/src/client.jsx
  var PACKAGE_NAME = "@traxinu/dsh-game-center";
  var NS = "dshGameCenter";
  var PANEL_ID = `${PACKAGE_NAME}:arcade`;
  var ASSET_BASE = "/dsh-game-center/assets/";
  var CATALOG_BASE = "/dsh-game-center/catalog";
  var SAVE_SLOTS = [1, 2, 3];
  var zh = {
    panel: "\u6E38\u620F\u5385",
    title: "\u6000\u65E7\u6E38\u620F\u5385",
    subtitle: "\u628A\u81EA\u5907\u7684\u7ECF\u5178\u4E3B\u673A ROM \u653E\u8FDB DSH\uFF0C\u5728\u672C\u5730\u6D4F\u89C8\u5668\u91CC\u76F4\u63A5\u6E38\u73A9\u3002",
    privacy: "ROM\u3001\u622A\u56FE\u548C\u5B58\u6863\u53EA\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668\u7684\u672C\u5730\u5B58\u50A8\u4E2D\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u3002",
    importButton: "\u5BFC\u5165 ROM",
    importBusy: "\u6B63\u5728\u5BFC\u5165\u2026",
    importingStatus: "\u6B63\u5728\u5BFC\u5165 {done}/{total}\uFF1A{name}",
    sampleButton: "\u8BD5\u73A9\u793A\u4F8B",
    sampleBusy: "\u6B63\u5728\u51C6\u5907\u793A\u4F8B\u2026",
    sampleFailed: "\u65E0\u6CD5\u8F7D\u5165\u793A\u4F8B\u6E38\u620F\uFF1A{message}",
    importDoneOne: "\u5DF2\u5BFC\u5165\u300A{name}\u300B\u3002",
    importDoneMany: "\u5DF2\u5BFC\u5165 {count} \u4E2A\u6E38\u620F\u3002",
    importDoneWithSkips: "\u5DF2\u5BFC\u5165 {count} \u4E2A\u6E38\u620F\uFF0C\u8DF3\u8FC7 {skipped} \u4E2A\u6587\u4EF6\u3002",
    importFailedHeading: "\u6709\u6587\u4EF6\u672A\u80FD\u5BFC\u5165",
    dismiss: "\u5173\u95ED",
    catalogButton: "\u4E0B\u8F7D ROM",
    catalogTitle: "\u514D\u8D39 ROM \u4E0B\u8F7D",
    catalogIntro: "\u8FD9\u91CC\u53EA\u6536\u5F55\u53EF\u81EA\u7531\u5206\u53D1\u7684\u5F00\u6E90 / \u540C\u4EBA\u6E38\u620F\u3002\u4E0B\u8F7D\u540E\u4F1A\u653E\u8FDB\u672C\u673A\u6E38\u620F\u5E93\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u3002",
    catalogLoading: "\u6B63\u5728\u8BFB\u53D6 ROM \u76EE\u5F55\u2026",
    catalogUnavailable: "\u65E0\u6CD5\u8BFB\u53D6 ROM \u76EE\u5F55\uFF1A{message}",
    catalogRetry: "\u91CD\u8BD5",
    catalogBy: "\u4F5C\u8005\uFF1A{author}",
    catalogFiles: "{count} \u4E2A\u6587\u4EF6 \xB7 {size}",
    catalogDownload: "\u4E0B\u8F7D\u5E76\u5BFC\u5165",
    catalogDownloading: "\u4E0B\u8F7D\u4E2D\u2026",
    catalogDownloadNamed: "\u4E0B\u8F7D\u5E76\u5BFC\u5165\uFF1A{title}",
    catalogDownloadError: "\u4E0B\u8F7D\u300A{title}\u300B\u5931\u8D25\uFF1A{message}",
    catalogSource: "\u9879\u76EE\u9875\u9762",
    catalogLicenseLink: "\u8BB8\u53EF\u8BC1",
    catalogNoCommercial: "\u8FD9\u91CC\u4E0D\u63D0\u4F9B\u5546\u4E1A\u6E38\u620F\u4E0B\u8F7D\uFF1B\u4F60\u4ECD\u53EF\u7528\u300C\u5BFC\u5165 ROM\u300D\u6DFB\u52A0\u81EA\u5DF1\u5408\u6CD5\u62E5\u6709\u7684\u6587\u4EF6\u3002",
    errUnsupported: "\u300A{name}\u300B\u7684\u683C\u5F0F\u4E0D\u53D7\u652F\u6301\u3002",
    errEmpty: "\u300A{name}\u300B\u662F\u7A7A\u6587\u4EF6\uFF0C\u672A\u5BFC\u5165\u3002",
    errTooLarge: "\u300A{name}\u300B\u8D85\u8FC7 512 MB\uFF0C\u672A\u5BFC\u5165\u3002",
    errDuplicate: "\u300A{name}\u300B\u5DF2\u5728\u6E38\u620F\u5E93\u4E2D\uFF0C\u5DF2\u8DF3\u8FC7\u3002",
    errRead: "\u65E0\u6CD5\u8BFB\u53D6\u300A{name}\u300B\uFF1A{message}",
    errSave: "\u65E0\u6CD5\u4FDD\u5B58\u300A{name}\u300B\uFF1A{message}",
    errCueFormat: "\u65E0\u6CD5\u8BC6\u522B\u300A{name}\u300B\u7684 cue \u683C\u5F0F\uFF0C\u672A\u5BFC\u5165\u3002\u8BF7\u4F7F\u7528\u5E26\u6807\u51C6 FILE \u6307\u4EE4\u7684 .cue \u6587\u4EF6\u3002",
    errCueMissing: "\u300A{name}\u300B\u7F3A\u5C11\u5B83\u5F15\u7528\u7684\u5149\u76D8\u6587\u4EF6 {file}\u3002\u8BF7\u628A .cue \u548C .bin \u4E00\u8D77\u9009\u4E2D\u518D\u5BFC\u5165\u3002",
    emptyTitle: "\u6E38\u620F\u5E93\u8FD8\u662F\u7A7A\u7684",
    emptyBody: "\u9009\u62E9 SFC\u300A\u9738\u738B\u7684\u5927\u96462\u300B\u7684 .sfc / .smc \u6587\u4EF6\uFF0C\u6216\u5176\u4ED6\u53D7\u652F\u6301\u7684 ROM\uFF1B\u4E5F\u53EF\u4EE5\u76F4\u63A5\u628A\u6587\u4EF6\u62D6\u8FDB\u6E38\u620F\u5385\u9875\u9762\u3002",
    emptyHint: "\u8BF7\u5148\u89E3\u538B zip / 7z\uFF1BPS1 \u7684 .cue \u548C\u5B83\u5F15\u7528\u7684 .bin \u8BF7\u4E00\u8D77\u9009\u4E2D\u3002\u5355\u4E2A\u6E38\u620F\u4E0A\u9650 512 MB\u3002",
    supportedLabel: "\u652F\u6301\u7684\u7CFB\u7EDF",
    dropTitle: "\u677E\u5F00\u9F20\u6807\u5BFC\u5165 ROM",
    dropBody: "\u652F\u6301 .sfc .smc .nes .gba .gb .gbc .md .z64 .n64 .v64 .nds .sms .gg .cue .bin \u7B49",
    libraryHeading: "\u6211\u7684\u6E38\u620F",
    libraryCount: "\u5171 {count} \u6B3E",
    startGame: "\u5F00\u59CB\u6E38\u620F",
    continueGame: "\u7EE7\u7EED\u6E38\u620F",
    startFresh: "\u4ECE\u5934\u5F00\u59CB",
    startNamed: "\u5F00\u59CB\u6E38\u620F\uFF1A{name}",
    continueNamed: "\u7EE7\u7EED\u6E38\u620F\uFF1A{name}",
    startFreshNamed: "\u4ECE\u5934\u5F00\u59CB\uFF1A{name}\uFF08\u4E0D\u8BFB\u53D6\u81EA\u52A8\u5B58\u6863\uFF09",
    startFreshHint: "\u4E0D\u8BFB\u53D6\u81EA\u52A8\u7EED\u73A9\u5B58\u6863\uFF0C\u4F46\u4FDD\u7559\u7535\u6C60\u5B58\u6863\u3002",
    resumeReady: "\u53EF\u7EE7\u7EED\u4E0A\u6B21\u8FDB\u5EA6",
    lastPlayed: "\u4E0A\u6B21\u6E38\u73A9\uFF1A{time}",
    neverPlayed: "\u5C1A\u672A\u6E38\u73A9",
    timeNow: "\u521A\u521A",
    timeMinutes: "{n} \u5206\u949F\u524D",
    timeHours: "{n} \u5C0F\u65F6\u524D",
    timeDays: "{n} \u5929\u524D",
    deleteNamed: "\u5220\u9664\u300A{name}\u300B",
    deleteTitle: "\u5220\u9664\u300A{name}\u300B\uFF1F",
    deleteBody: "ROM\u3001\u5373\u65F6\u5B58\u6863\u3001\u7535\u6C60\u5B58\u6863\u548C\u6E38\u620F\u622A\u56FE\u90FD\u4F1A\u4ECE\u6B64\u6D4F\u89C8\u5668\u4E2D\u79FB\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",
    deleteBusy: "\u6B63\u5728\u5220\u9664\u2026",
    confirmDelete: "\u5220\u9664",
    deleteDone: "\u5DF2\u5220\u9664\u300A{name}\u300B\u53CA\u5176\u672C\u5730\u5B58\u6863\u3002",
    deleteFailed: "\u5220\u9664\u5931\u8D25\uFF1A{message}",
    cancel: "\u53D6\u6D88",
    close: "\u5173\u95ED",
    sampleBadge: "\u5F00\u6E90\u793A\u4F8B",
    libraryLoading: "\u6B63\u5728\u6253\u5F00\u6E38\u620F\u5E93\u2026",
    libraryErrorTitle: "\u65E0\u6CD5\u6253\u5F00\u672C\u5730\u6E38\u620F\u5E93",
    libraryErrorBody: "\u8BFB\u53D6 IndexedDB \u5931\u8D25\uFF1A{message}",
    retry: "\u91CD\u8BD5",
    footerSample: "\u5F00\u6E90\u793A\u4F8B\uFF1ABaby Beatdown\uFF08GPL-3.0\uFF09\xB7 PS1 DVD Logo Demo\uFF08BSD-3-Clause\uFF09",
    footerCores: "\u5185\u6838\uFF1Asnes9x \xB7 FCEUmm \xB7 mGBA \xB7 Gambatte \xB7 Genesis Plus GX \xB7 PCSX-ReARMed \xB7 Mupen64Plus-Next \xB7 DeSmuME",
    playerLoading: "\u6B63\u5728\u8F7D\u5165\u6E38\u620F\u2026",
    playerPreparing: "\u6B63\u5728\u51C6\u5907 {system} \u5185\u6838\u3002\u9996\u6B21\u6253\u5F00\u67D0\u4E2A\u7CFB\u7EDF\u9700\u8981\u591A\u7B49\u4E00\u4F1A\u513F\u3002",
    playerErrorTitle: "\u6E38\u620F\u6CA1\u6709\u542F\u52A8",
    playerErrorBody: "\u65E0\u6CD5\u8F7D\u5165\u6A21\u62DF\u5668\uFF1A{message}",
    playerErrorRomMissing: "\u627E\u4E0D\u5230\u8FD9\u4E2A\u6E38\u620F\u7684 ROM \u6570\u636E\uFF0C\u53EF\u80FD\u5DF2\u88AB\u6D4F\u89C8\u5668\u6E05\u7406\u3002\u8BF7\u8FD4\u56DE\u6E38\u620F\u5E93\uFF0C\u5220\u9664\u540E\u91CD\u65B0\u5BFC\u5165\u3002",
    biosFetchFailed: "\u8BFB\u53D6\u5185\u7F6E PS1 \u56FA\u4EF6\u5931\u8D25\uFF1A{message}",
    backToLibrary: "\u8FD4\u56DE\u6E38\u620F\u5E93",
    leaving: "\u6B63\u5728\u4FDD\u5B58\u2026",
    pausedStatus: "\u5DF2\u6682\u505C",
    runningStatus: "\u8FD0\u884C\u4E2D",
    pause: "\u6682\u505C",
    resume: "\u7EE7\u7EED",
    savesButton: "\u5B58\u6863\u4E0E\u8BFB\u6863",
    restart: "\u91CD\u542F",
    fullscreen: "\u5168\u5C4F",
    exitFullscreen: "\u9000\u51FA\u5168\u5C4F",
    mute: "\u9759\u97F3",
    unmute: "\u53D6\u6D88\u9759\u97F3",
    focusHint: "\u70B9\u51FB\u753B\u9762\u83B7\u53D6\u952E\u76D8\u7126\u70B9",
    keyboardReady: "\u952E\u76D8\u63A7\u5236\u5DF2\u542F\u7528",
    resumedProgress: "\u5DF2\u4ECE\u81EA\u52A8\u7EED\u73A9\u5B58\u6863\u6062\u590D\u3002",
    keyboardHelp: "\u6309\u952E\u8BF4\u660E",
    autoSaveNote: "\u7535\u6C60\u5B58\u6863\u4F1A\u81EA\u52A8\u5199\u5165\uFF1B\u79BB\u5F00\u524D\u4F1A\u5728\u672C\u673A\u4FDD\u5B58\u81EA\u52A8\u7EED\u73A9\u8FDB\u5EA6\u3002\u6BCF 60 \u79D2\u4E5F\u4F1A\u81EA\u52A8\u7559\u4E00\u4E2A\u7EED\u73A9\u5B58\u6863\u3002",
    autoSaveFailed: "\u81EA\u52A8\u5B58\u6863\u6CA1\u6709\u5199\u5165\u6210\u529F\u3002\u8BF7\u7528\u300C\u5B58\u6863\u4E0E\u8BFB\u6863\u300D\u624B\u52A8\u4FDD\u5B58\uFF0C\u5E76\u68C0\u67E5\u6D4F\u89C8\u5668\u5B58\u50A8\u7A7A\u95F4\u3002",
    canvasLabel: "\u300A{name}\u300B\u7684\u6E38\u620F\u753B\u9762",
    savesTitle: "\u5B58\u6863\u4E0E\u8BFB\u6863",
    savesHint: "\u5373\u65F6\u5B58\u6863\u4F1A\u8BB0\u5F55\u6B64\u523B\u7684\u6E38\u620F\u8FDB\u5EA6\uFF1B\u7535\u6C60\u5B58\u6863\u7531\u6E38\u620F\u81EA\u8EAB\u7684\u5B58\u6863\u529F\u80FD\u81EA\u52A8\u5199\u5165\u3002",
    savesLoading: "\u6B63\u5728\u8BFB\u53D6\u5B58\u6863\u2026",
    savesError: "\u8BFB\u53D6\u5B58\u6863\u5931\u8D25\uFF1A{message}",
    savesEmpty: "\u8FD8\u6CA1\u6709\u5373\u65F6\u5B58\u6863\u3002",
    slot: "\u5B58\u6863 {n}",
    emptySlot: "\u7A7A\u5B58\u6863",
    saveToSlot: "\u4FDD\u5B58\u5230\u6B64\u69FD",
    readSlot: "\u8BFB\u53D6",
    saveToSlotNamed: "\u4FDD\u5B58\u5230\u5B58\u6863 {n}\uFF1A{name}",
    readSlotNamed: "\u8BFB\u53D6\u5B58\u6863 {n}\uFF1A{name}",
    savingSlot: "\u4FDD\u5B58\u4E2D\u2026",
    readingSlot: "\u8BFB\u53D6\u4E2D\u2026",
    savedSlot: "\u5DF2\u4FDD\u5B58\u5230\u5B58\u6863 {n}\u3002",
    loadedSlot: "\u5DF2\u8BFB\u53D6\u5B58\u6863 {n}\u3002",
    saveFailed: "\u4FDD\u5B58\u5931\u8D25\uFF1A{message}",
    loadFailed: "\u8BFB\u53D6\u5931\u8D25\uFF1A{message}",
    slotSavedAt: "\u4FDD\u5B58\u4E8E {time}",
    saveStateNoThumb: "\u6682\u65E0\u7F29\u7565\u56FE",
    deleteSlot: "\u5220\u9664\u5B58\u6863 {n}",
    deleteSlotQuestion: "\u5220\u9664\u8FD9\u4E2A\u5B58\u6863\uFF1F",
    deleteSlotDone: "\u5DF2\u5220\u9664\u5B58\u6863 {n}\u3002",
    deleteSlotFailed: "\u5220\u9664\u5B58\u6863\u5931\u8D25\uFF1A{message}",
    resetTitle: "\u91CD\u542F\u6E38\u620F\uFF1F",
    resetBody: "\u5F53\u524D\u672A\u4FDD\u5B58\u7684\u8FDB\u5EA6\u4F1A\u4E22\u5931\uFF1B\u7535\u6C60\u5B58\u6863\u548C\u5373\u65F6\u5B58\u6863\u4E0D\u53D7\u5F71\u54CD\u3002",
    confirmReset: "\u91CD\u542F\u6E38\u620F",
    resetting: "\u6B63\u5728\u91CD\u542F\u2026",
    resetDone: "\u6E38\u620F\u5DF2\u91CD\u542F\u3002",
    resetFailed: "\u91CD\u542F\u5931\u8D25\uFF1A{message}",
    fullscreenUnsupported: "\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u5168\u5C4F\u3002",
    fullscreenFailed: "\u65E0\u6CD5\u5207\u6362\u5168\u5C4F\uFF1A{message}",
    controlDpad: "\u79FB\u52A8",
    controlB: "B",
    controlA: "A",
    controlY: "Y",
    controlX: "X",
    controlL: "L",
    controlR: "R",
    controlStart: "\u5F00\u59CB",
    controlSelect: "\u9009\u62E9",
    controlMdA: "A",
    controlMdB: "B",
    controlMdC: "C",
    controlMdX: "X",
    controlMdY: "Y",
    controlMdZ: "Z",
    controlCross: "\xD7\uFF08Cross\uFF09",
    controlCircle: "\u25CB\uFF08Circle\uFF09",
    controlSquare: "\u25A1\uFF08Square\uFF09",
    controlTriangle: "\u25B3\uFF08Triangle\uFF09",
    controlL1: "L1",
    controlR1: "R1",
    controlL2: "L2",
    controlR2: "R2",
    controlStick: "\u5DE6\u6447\u6746",
    controlN64A: "A",
    controlN64B: "B",
    controlN64Z: "Z",
    controlCUp: "C \u2191",
    controlCDown: "C \u2193",
    controlCLeft: "C \u2190",
    controlCRight: "C \u2192",
    controlButton1: "\u6309\u952E 1",
    controlButton2: "\u6309\u952E 2"
  };
  var en = {
    panel: "Game room",
    title: "Retro game room",
    subtitle: "Bring your own classic console ROMs into DSH and play them locally in the browser.",
    privacy: "ROMs, screenshots and saves stay in this browser\u2019s local storage. Nothing is uploaded.",
    importButton: "Import ROM",
    importBusy: "Importing\u2026",
    importingStatus: "Importing {done}/{total}: {name}",
    sampleButton: "Try the sample",
    sampleBusy: "Preparing the sample\u2026",
    sampleFailed: "Could not load the sample game: {message}",
    importDoneOne: "Imported {name}.",
    importDoneMany: "Imported {count} games.",
    importDoneWithSkips: "Imported {count} games and skipped {skipped} files.",
    importFailedHeading: "Some files could not be imported",
    dismiss: "Dismiss",
    catalogButton: "Download ROMs",
    catalogTitle: "Free ROM downloads",
    catalogIntro: "Only open-source and freely redistributable games are listed. Downloads go into your local library and are not uploaded.",
    catalogLoading: "Loading the ROM catalog\u2026",
    catalogUnavailable: "Could not load the ROM catalog: {message}",
    catalogRetry: "Retry",
    catalogBy: "By {author}",
    catalogFiles: "{count} file(s) \xB7 {size}",
    catalogDownload: "Download & import",
    catalogDownloading: "Downloading\u2026",
    catalogDownloadNamed: "Download and import: {title}",
    catalogDownloadError: "Could not download {title}: {message}",
    catalogSource: "Project page",
    catalogLicenseLink: "License",
    catalogNoCommercial: "No commercial games are offered here. Use Import ROM for files you may use yourself.",
    errUnsupported: "{name} is not a supported ROM format.",
    errEmpty: "{name} is empty and was not imported.",
    errTooLarge: "{name} is larger than 512 MB and was not imported.",
    errDuplicate: "{name} is already in the library and was skipped.",
    errRead: "Could not read {name}: {message}",
    errSave: "Could not save {name}: {message}",
    errCueFormat: "Could not read the cue sheet in {name}; use a .cue file with standard FILE entries.",
    errCueMissing: "{name} is missing the disc file it references ({file}). Select the .cue and .bin together and import again.",
    emptyTitle: "Your game library is empty",
    emptyBody: "Choose the .sfc / .smc file for a Super Famicom game such as Romance of the Three Kingdoms II, or any other supported ROM. You can also drag files into the game room page.",
    emptyHint: "Unpack zip / 7z archives first; select a PS1 .cue together with its .bin files. One game may be up to 512 MB.",
    supportedLabel: "Supported systems",
    dropTitle: "Release to import ROMs",
    dropBody: "Supports .sfc .smc .nes .gba .gb .gbc .md .z64 .n64 .v64 .nds .sms .gg .cue .bin and more",
    libraryHeading: "My games",
    libraryCount: "{count} games",
    startGame: "Start game",
    continueGame: "Continue",
    startFresh: "Start fresh",
    startNamed: "Start game: {name}",
    continueNamed: "Continue: {name}",
    startFreshNamed: "Start fresh: {name} (ignore auto-save)",
    startFreshHint: "Ignore the auto-resume state but keep the battery save.",
    resumeReady: "Auto-resume is available",
    lastPlayed: "Last played {time}",
    neverPlayed: "Not played yet",
    timeNow: "just now",
    timeMinutes: "{n} min ago",
    timeHours: "{n} h ago",
    timeDays: "{n} d ago",
    deleteNamed: "Delete {name}",
    deleteTitle: "Delete {name}?",
    deleteBody: "The ROM, manual save states, battery save and cover will be removed from this browser. This cannot be undone.",
    deleteBusy: "Deleting\u2026",
    confirmDelete: "Delete",
    deleteDone: "Deleted {name} and its local saves.",
    deleteFailed: "Delete failed: {message}",
    cancel: "Cancel",
    close: "Close",
    sampleBadge: "Open-source sample",
    libraryLoading: "Opening your game library\u2026",
    libraryErrorTitle: "Could not open the local game library",
    libraryErrorBody: "Reading IndexedDB failed: {message}",
    retry: "Retry",
    footerSample: "Open-source samples: Baby Beatdown (GPL-3.0) \xB7 PS1 DVD Logo Demo (BSD-3-Clause)",
    footerCores: "Cores: snes9x \xB7 FCEUmm \xB7 mGBA \xB7 Gambatte \xB7 Genesis Plus GX \xB7 PCSX-ReARMed \xB7 Mupen64Plus-Next \xB7 DeSmuME",
    playerLoading: "Loading the game\u2026",
    playerPreparing: "Preparing the {system} core. The first launch of a system takes a little longer.",
    playerErrorTitle: "The game did not start",
    playerErrorBody: "Could not load the emulator: {message}",
    playerErrorRomMissing: "The ROM data for this game is missing; the browser may have cleared it. Return to the library, delete the entry and import the ROM again.",
    biosFetchFailed: "Could not load the built-in PS1 firmware: {message}",
    backToLibrary: "Back to library",
    leaving: "Saving\u2026",
    pausedStatus: "Paused",
    runningStatus: "Running",
    pause: "Pause",
    resume: "Resume",
    savesButton: "Saves",
    restart: "Restart",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    mute: "Mute",
    unmute: "Unmute",
    focusHint: "Click the game picture to give it keyboard focus",
    keyboardReady: "Keyboard control is on",
    resumedProgress: "Resumed from the auto-save.",
    keyboardHelp: "Keyboard controls",
    autoSaveNote: "Battery saves are written automatically. An auto-resume state is saved locally when you leave and every 60 seconds.",
    autoSaveFailed: "An automatic save could not be written. Use Saves to save manually and check the browser\u2019s storage.",
    canvasLabel: "Game screen for {name}",
    savesTitle: "Save states",
    savesHint: "Manual save states capture this exact moment. Battery saves are written automatically by the game.",
    savesLoading: "Reading save states\u2026",
    savesError: "Could not read save states: {message}",
    savesEmpty: "No manual save states yet.",
    slot: "Slot {n}",
    emptySlot: "Empty slot",
    saveToSlot: "Save here",
    readSlot: "Load",
    saveToSlotNamed: "Save to slot {n}: {name}",
    readSlotNamed: "Load slot {n}: {name}",
    savingSlot: "Saving\u2026",
    readingSlot: "Loading\u2026",
    savedSlot: "Saved to slot {n}.",
    loadedSlot: "Loaded slot {n}.",
    saveFailed: "Save failed: {message}",
    loadFailed: "Load failed: {message}",
    slotSavedAt: "Saved at {time}",
    saveStateNoThumb: "No thumbnail",
    deleteSlot: "Delete save slot {n}",
    deleteSlotQuestion: "Delete this save?",
    deleteSlotDone: "Deleted save slot {n}.",
    deleteSlotFailed: "Could not delete the save: {message}",
    resetTitle: "Restart the game?",
    resetBody: "Unsaved progress will be lost. Battery saves and manual save states are not affected.",
    confirmReset: "Restart game",
    resetting: "Restarting\u2026",
    resetDone: "The game restarted.",
    resetFailed: "Restart failed: {message}",
    fullscreenUnsupported: "This browser does not support fullscreen.",
    fullscreenFailed: "Could not switch fullscreen: {message}",
    controlDpad: "D-pad",
    controlB: "B",
    controlA: "A",
    controlY: "Y",
    controlX: "X",
    controlL: "L",
    controlR: "R",
    controlStart: "Start",
    controlSelect: "Select",
    controlMdA: "A",
    controlMdB: "B",
    controlMdC: "C",
    controlMdX: "X",
    controlMdY: "Y",
    controlMdZ: "Z",
    controlCross: "\xD7 Cross",
    controlCircle: "\u25CB Circle",
    controlSquare: "\u25A1 Square",
    controlTriangle: "\u25B3 Triangle",
    controlL1: "L1",
    controlR1: "R1",
    controlL2: "L2",
    controlR2: "R2",
    controlStick: "Left stick",
    controlN64A: "A",
    controlN64B: "B",
    controlN64Z: "Z",
    controlCUp: "C up",
    controlCDown: "C down",
    controlCLeft: "C left",
    controlCRight: "C right",
    controlButton1: "Button 1",
    controlButton2: "Button 2"
  };
  window.__ModuleLoader__.load({
    id: PACKAGE_NAME,
    factory(require2) {
      return createClient(require2("react"));
    }
  });
  function createClient(React) {
    const { useCallback, useEffect, useRef, useState } = React;
    const h = React.createElement;
    const Fragment = React.Fragment;
    function errorMessage(error) {
      if (error && typeof error === "object" && "message" in error) return String(error.message);
      return String(error);
    }
    function formatBytes(bytes) {
      if (!Number.isFinite(bytes)) return "";
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    function relativeTime(timestamp, t) {
      const elapsed = Math.max(0, Date.now() - timestamp);
      if (elapsed < 60 * 1e3) return t("timeNow");
      if (elapsed < 60 * 60 * 1e3) return t("timeMinutes", { n: Math.max(1, Math.floor(elapsed / 6e4)) });
      if (elapsed < 24 * 60 * 60 * 1e3) return t("timeHours", { n: Math.floor(elapsed / 36e5) });
      if (elapsed < 7 * 24 * 60 * 60 * 1e3) return t("timeDays", { n: Math.floor(elapsed / 864e5) });
      return new Date(timestamp).toLocaleDateString();
    }
    function formatTimestamp(timestamp) {
      try {
        return new Date(timestamp).toLocaleString(void 0, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
      } catch {
        return new Date(timestamp).toLocaleString();
      }
    }
    function displayNameOf(fileName) {
      const base = fileName.replace(/\.[^.]+$/, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim();
      return (base || fileName).slice(0, 120);
    }
    function emulatorRomFileName(game) {
      const extension = extensionOf(game.fileName) || "bin";
      const ascii = game.fileName.replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "game";
      const suffix = String(game.id).replace(/[^A-Za-z0-9]/g, "").slice(-6) || "local";
      return `${ascii}-${suffix}.${extension}`;
    }
    function fileBasename(name) {
      return String(name).split(/[\\/]/).pop() || String(name);
    }
    function cueFileNames(text) {
      const names = [];
      const seen = /* @__PURE__ */ new Set();
      const pattern = /^\s*FILE\s+(?:"([^"]+)"|(\S+))\s+\S+/gm;
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const name = fileBasename((match[1] ?? match[2] ?? "").trim());
        if (name && !seen.has(name.toLowerCase())) {
          seen.add(name.toLowerCase());
          names.push(name);
        }
      }
      return names;
    }
    function rewriteCueReferences(text, mapping) {
      return text.replace(
        /^(\s*FILE\s+)(?:"([^"]+)"|(\S+))([^\r\n]*)$/gm,
        (line, prefix, quoted, bare, suffix) => {
          const original = fileBasename((quoted ?? bare ?? "").trim());
          const replacement = mapping.get(original.toLowerCase());
          return replacement ? `${prefix}"${replacement}"${suffix}` : line;
        }
      );
    }
    async function blobToDataUrl(blob) {
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(reader.error || new Error("Could not read a blob"));
        reader.readAsDataURL(blob);
      });
    }
    function emscriptenModuleOf(emu) {
      try {
        return emu.getEmscriptenModule();
      } catch {
        return null;
      }
    }
    function hasModernStateApi(emu) {
      const Module = emscriptenModuleOf(emu);
      return Boolean(
        Module && typeof Module.cwrap === "function" && typeof Module._save_state_info === "function" && typeof Module._load_state === "function"
      );
    }
    async function screenshotHasContent(blob) {
      if (typeof createImageBitmap !== "function") return true;
      let bitmap;
      try {
        bitmap = await createImageBitmap(blob);
        const width = Math.max(1, Math.min(160, bitmap.width));
        const height = Math.max(1, Math.round(width * bitmap.height / Math.max(1, bitmap.width)));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) return true;
        context.drawImage(bitmap, 0, 0, width, height);
        const data = context.getImageData(0, 0, width, height).data;
        let lit = 0;
        for (let i2 = 0; i2 < data.length; i2 += 16) {
          if (data[i2] + data[i2 + 1] + data[i2 + 2] > 24) lit += 1;
        }
        return lit > 4;
      } catch {
        return true;
      } finally {
        if (bitmap && typeof bitmap.close === "function") bitmap.close();
      }
    }
    async function captureModernScreenshot(emu) {
      const Module = emscriptenModuleOf(emu);
      const fs = emu.getEmscriptenFS();
      try {
        fs.unlink("/screenshot.png");
      } catch {
      }
      Module.cwrap("cmd_take_screenshot", "", [])();
      for (let i2 = 0; i2 < 60; i2 += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 50));
        let stat;
        try {
          stat = fs.stat("/screenshot.png");
        } catch {
          continue;
        }
        if (stat && stat.size > 0) {
          const bytes = fs.readFile("/screenshot.png");
          try {
            fs.unlink("/screenshot.png");
          } catch {
          }
          return new Blob([bytes], { type: "image/png" });
        }
      }
      throw new Error("The emulator did not produce a screenshot");
    }
    async function captureEmulatorScreenshot(emu) {
      if (hasModernStateApi(emu)) return await captureModernScreenshot(emu);
      return await emu.screenshot();
    }
    async function captureEmulatorState(emu) {
      if (!hasModernStateApi(emu)) return await emu.saveState();
      const Module = emscriptenModuleOf(emu);
      const info = Module.cwrap("save_state_info", "string", [])();
      const [sizeText, pointerText, ok] = String(info).split("|");
      if (ok !== "1") throw new Error(info || "The emulator refused to save its state");
      const size = Number(sizeText);
      const pointer = Number(pointerText);
      if (!Number.isFinite(size) || !Number.isFinite(pointer) || size <= 0) {
        throw new Error(`Unexpected save-state response: ${info}`);
      }
      const state = new Blob([Module.HEAPU8.slice(pointer, pointer + size)]);
      let thumbnail = null;
      try {
        thumbnail = await captureModernScreenshot(emu);
      } catch (error) {
        console.warn("[dsh-game-center] Could not capture a state thumbnail", error);
      }
      if (thumbnail && !await screenshotHasContent(thumbnail)) thumbnail = null;
      return { state, thumbnail };
    }
    async function restoreEmulatorState(emu, data) {
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
      if (!hasModernStateApi(emu)) return await emu.loadState(new Blob([bytes]));
      const Module = emscriptenModuleOf(emu);
      const fs = emu.getEmscriptenFS();
      try {
        fs.unlink("/game.state");
      } catch {
      }
      fs.writeFile("/game.state", bytes);
      try {
        Module.cwrap("load_state", "number", ["string", "number"])("game.state", 0);
      } finally {
        window.setTimeout(() => {
          try {
            fs.unlink("/game.state");
          } catch {
          }
        }, 5e3);
      }
    }
    const GAME_KEY_CODES = /* @__PURE__ */ new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "KeyZ",
      "KeyX",
      "KeyA",
      "KeyS",
      "KeyQ",
      "KeyW",
      "KeyE",
      "KeyC",
      "KeyI",
      "KeyJ",
      "KeyK",
      "KeyL",
      "Enter",
      "ShiftRight"
    ]);
    function Icon({ name, size = 16 }) {
      const common = {
        width: size,
        height: size,
        viewBox: "0 0 16 16",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.6,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        focusable: "false"
      };
      if (name === "plus") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M8 3.2v9.6M3.2 8h9.6" }));
      }
      if (name === "download") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M8 2.8v6.6M5.6 7.3L8 9.7l2.4-2.4M3.1 12.7h9.8" }));
      }
      if (name === "play") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M5 3.4l7 4.6-7 4.6z", fill: "currentColor", stroke: "none" }));
      }
      if (name === "lock") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("rect", { x: "3.2", y: "7", width: "9.6", height: "6.5", rx: "1.5" }), /* @__PURE__ */ h("path", { d: "M5.4 7V5.3a2.6 2.6 0 015.2 0V7" }));
      }
      if (name === "trash") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M3.2 4.4h9.6M6.2 4.4V3h3.6v1.4M4.7 4.4l.5 8.2h5.6l.5-8.2M6.7 6.8v3.4M9.3 6.8v3.4" }));
      }
      if (name === "x") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M4 4l8 8M12 4l-8 8" }));
      }
      if (name === "back") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M9.6 3.4L5 8l4.6 4.6M5.3 8h7.2" }));
      }
      if (name === "clock") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "5.3" }), /* @__PURE__ */ h("path", { d: "M8 5v3.2l2.1 1.3" }));
      }
      if (name === "save") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M3.4 3.3h7l2.2 2.2v7.2h-9.2z" }), /* @__PURE__ */ h("path", { d: "M5.4 3.3v3.1h4.3V3.3M5.2 10.7h5.6" }));
      }
      if (name === "pause") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M6 3.6v8.8M10 3.6v8.8", strokeWidth: "2" }));
      }
      if (name === "sound") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M3.2 6.2h2.2l3-2.4v8.4l-3-2.4H3.2z" }), /* @__PURE__ */ h("path", { d: "M10.6 5.7a3.4 3.4 0 010 4.6M12.2 4a5.7 5.7 0 010 8" }));
      }
      if (name === "refresh") {
        return /* @__PURE__ */ h("svg", { ...common }, /* @__PURE__ */ h("path", { d: "M12.8 7.8A4.8 4.8 0 113.8 6" }), /* @__PURE__ */ h("path", { d: "M3.8 2.9v3.3h3.3" }));
      }
      return null;
    }
    function ArcadePanelIcon({ size = 18, active }) {
      return /* @__PURE__ */ h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 36 36",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg",
          "data-dgc-sidebar-icon": "true",
          "aria-hidden": "true",
          focusable: "false"
        },
        /* @__PURE__ */ h(
          "path",
          {
            d: "M10.1 10.8H25.9C29.5 10.8 32 13.1 32.8 16.9L34.3 23.8C34.9 26.6 32.9 28.8 30.4 28.8C28.6 28.8 27.4 27.9 26.2 26.5L24.1 24H11.9L9.8 26.5C8.6 27.9 7.4 28.8 5.6 28.8C3.1 28.8 1.1 26.6 1.7 23.8L3.2 16.9C4 13.1 6.5 10.8 10.1 10.8Z",
            stroke: "currentColor",
            strokeWidth: active ? 2.3 : 2,
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ h("path", { d: "M8.2 19.3H14M11.1 16.4V22.2", stroke: "currentColor", strokeWidth: "2.1", strokeLinecap: "round" }),
        /* @__PURE__ */ h("circle", { cx: "24.5", cy: "17.8", r: "1.55", fill: "currentColor" }),
        /* @__PURE__ */ h("circle", { cx: "28.2", cy: "21.1", r: "1.55", fill: "currentColor" })
      );
    }
    function Spinner({ small = false }) {
      return /* @__PURE__ */ h("span", { className: `dgc-spinner${small ? " dgc-spinner-small" : ""}`, "aria-hidden": "true" });
    }
    function Toast({ notice, onClose, t }) {
      const isError = notice.kind === "error";
      return /* @__PURE__ */ h(
        "div",
        {
          className: `dgc-toast${isError ? " dgc-toast-error" : ""}`,
          role: isError ? "alert" : "status",
          "aria-live": isError ? "assertive" : "polite"
        },
        /* @__PURE__ */ h("span", { className: "dgc-toast-text" }, notice.text),
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-icon-btn dgc-toast-close",
            "aria-label": t("dismiss"),
            onClick: onClose
          },
          /* @__PURE__ */ h(Icon, { name: "x", size: 14 })
        )
      );
    }
    function useModalFocus(open, dialogRef, onClose, restoreFocus = true) {
      const onCloseRef = useRef(onClose);
      onCloseRef.current = onClose;
      useEffect(() => {
        if (!open) return void 0;
        const previous = document.activeElement;
        const node = dialogRef.current;
        let frame = 0;
        if (node) {
          frame = window.requestAnimationFrame(() => {
            try {
              node.focus({ preventScroll: true });
            } catch {
              try {
                node.focus();
              } catch {
              }
            }
          });
        }
        function onKeyDown(event) {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCloseRef.current?.();
            return;
          }
          if (event.key !== "Tab" || !node) return;
          const focusable = Array.from(node.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )).filter((element) => element.getClientRects().length > 0);
          if (focusable.length === 0) {
            event.preventDefault();
            node.focus();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (event.shiftKey) {
            if (active === first || active === node || !node.contains(active)) {
              event.preventDefault();
              last.focus();
            }
          } else if (active === last || active === node || !node.contains(active)) {
            event.preventDefault();
            first.focus();
          }
        }
        document.addEventListener("keydown", onKeyDown, true);
        return () => {
          window.cancelAnimationFrame(frame);
          document.removeEventListener("keydown", onKeyDown, true);
          if (restoreFocus && previous && typeof previous.focus === "function") {
            try {
              previous.focus({ preventScroll: true });
            } catch {
            }
          }
        };
      }, [open, dialogRef, restoreFocus]);
    }
    function ConfirmDialog({
      t,
      title,
      body,
      confirmLabel,
      busyLabel,
      onCancel,
      onConfirm,
      busy = false,
      danger = false,
      testId = "confirm"
    }) {
      const dialogRef = useRef(null);
      useModalFocus(true, dialogRef, () => {
        if (!busy) onCancel();
      });
      return /* @__PURE__ */ h("div", { className: "dgc-modal-layer" }, /* @__PURE__ */ h(
        "div",
        {
          ref: dialogRef,
          className: "dgc-dialog dgc-dialog-small",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "dgc-confirm-title",
          tabIndex: -1,
          "data-dgc-modal": testId
        },
        /* @__PURE__ */ h("div", { className: "dgc-dialog-head" }, /* @__PURE__ */ h("h2", { id: "dgc-confirm-title", className: "dgc-dialog-title" }, title)),
        /* @__PURE__ */ h("p", { className: "dgc-dialog-copy" }, body),
        /* @__PURE__ */ h("div", { className: "dgc-dialog-actions" }, /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: onCancel, disabled: busy }, t("cancel")), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: `dgc-btn${danger ? " dgc-btn-danger" : ""}`,
            onClick: onConfirm,
            disabled: busy,
            "data-dgc-confirm": testId
          },
          busy ? busyLabel || confirmLabel : confirmLabel
        ))
      ));
    }
    function CatalogDialog({ t, catalog, loading, error, busyId, onClose, onRetry, onDownload }) {
      const dialogRef = useRef(null);
      useModalFocus(true, dialogRef, onClose);
      const entries = catalog && Array.isArray(catalog.entries) ? catalog.entries : [];
      const busy = Boolean(busyId);
      return /* @__PURE__ */ h("div", { className: "dgc-modal-layer" }, /* @__PURE__ */ h(
        "div",
        {
          ref: dialogRef,
          className: "dgc-dialog dgc-dialog-catalog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "dgc-catalog-title",
          "aria-busy": loading ? "true" : void 0,
          tabIndex: -1,
          "data-dgc-modal": "catalog"
        },
        /* @__PURE__ */ h("div", { className: "dgc-dialog-head" }, /* @__PURE__ */ h("h2", { id: "dgc-catalog-title", className: "dgc-dialog-title" }, t("catalogTitle")), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-icon-btn",
            "aria-label": t("close"),
            onClick: onClose,
            disabled: busy
          },
          /* @__PURE__ */ h(Icon, { name: "x", size: 14 })
        )),
        /* @__PURE__ */ h("p", { className: "dgc-dialog-copy" }, t("catalogIntro")),
        loading ? /* @__PURE__ */ h("div", { className: "dgc-state", role: "status", "aria-live": "polite" }, /* @__PURE__ */ h(Spinner, null), /* @__PURE__ */ h("p", { className: "dgc-state-copy" }, t("catalogLoading"))) : null,
        !loading && error ? /* @__PURE__ */ h("div", { className: "dgc-state dgc-state-error", role: "alert" }, /* @__PURE__ */ h("p", { className: "dgc-state-copy" }, t("catalogUnavailable", { message: error })), /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: onRetry, disabled: busy }, /* @__PURE__ */ h(Icon, { name: "refresh", size: 14 }), " ", t("catalogRetry"))) : null,
        !loading && !error && entries.length > 0 ? /* @__PURE__ */ h("div", { className: "dgc-catalog-list" }, entries.map((entry) => {
          const system = SYSTEMS[entry.system];
          const files = Array.isArray(entry.files) ? entry.files : [];
          const size = files.reduce((sum, file) => sum + Number(file.size || 0), 0);
          const thisBusy = busyId === entry.id;
          return /* @__PURE__ */ h("article", { className: "dgc-catalog-item", key: entry.id, "data-dgc-catalog-id": entry.id }, /* @__PURE__ */ h("div", { className: "dgc-catalog-item-head" }, /* @__PURE__ */ h("h3", { className: "dgc-catalog-item-title" }, entry.title), /* @__PURE__ */ h("span", { className: "dgc-chip" }, system ? system.label : entry.system)), /* @__PURE__ */ h("p", { className: "dgc-catalog-desc" }, entry.description), /* @__PURE__ */ h("p", { className: "dgc-catalog-meta" }, /* @__PURE__ */ h("span", null, t("catalogBy", { author: entry.author })), /* @__PURE__ */ h("span", null, entry.license), /* @__PURE__ */ h("span", null, t("catalogFiles", { count: files.length, size: formatBytes(size) }))), /* @__PURE__ */ h("div", { className: "dgc-catalog-links" }, entry.sourceUrl ? /* @__PURE__ */ h("a", { href: entry.sourceUrl, target: "_blank", rel: "noreferrer noopener" }, t("catalogSource")) : null, entry.licenseUrl ? /* @__PURE__ */ h("a", { href: entry.licenseUrl, target: "_blank", rel: "noreferrer noopener" }, t("catalogLicenseLink")) : null), /* @__PURE__ */ h("div", { className: "dgc-catalog-actions" }, /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-btn dgc-btn-primary",
              onClick: () => onDownload(entry),
              disabled: busy,
              "aria-label": t("catalogDownloadNamed", { title: entry.title })
            },
            thisBusy ? /* @__PURE__ */ h(Spinner, { small: true }) : /* @__PURE__ */ h(Icon, { name: "download", size: 14 }),
            thisBusy ? t("catalogDownloading") : t("catalogDownload")
          )));
        })) : null,
        /* @__PURE__ */ h("p", { className: "dgc-catalog-note" }, t("catalogNoCommercial")),
        /* @__PURE__ */ h("div", { className: "dgc-dialog-actions" }, /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: onClose, disabled: busy }, t("close")))
      ));
    }
    function EmptyArtwork() {
      return /* @__PURE__ */ h("svg", { viewBox: "0 0 300 160", width: "100%", height: "auto", role: "presentation", focusable: "false", "aria-hidden": "true" }, /* @__PURE__ */ h("defs", null, /* @__PURE__ */ h("linearGradient", { id: "dgcEmptyArt", x1: "0", y1: "0", x2: "1", y2: "1" }, /* @__PURE__ */ h("stop", { offset: "0", stopColor: "#5367ee" }), /* @__PURE__ */ h("stop", { offset: "1", stopColor: "#9f55d7" }))), /* @__PURE__ */ h("ellipse", { cx: "150", cy: "148", rx: "100", ry: "8", fill: "var(--dsw-alias-bg-layer-2)" }), /* @__PURE__ */ h(
        "rect",
        {
          x: "58",
          y: "24",
          width: "184",
          height: "108",
          rx: "18",
          fill: "var(--dsw-alias-bg-layer-2)",
          stroke: "var(--dsw-alias-border-l2)",
          strokeWidth: "1.5"
        }
      ), /* @__PURE__ */ h("rect", { x: "91", y: "42", width: "118", height: "66", rx: "9", fill: "url(#dgcEmptyArt)" }), /* @__PURE__ */ h("path", { d: "M110 90l24-18-24-18z", fill: "rgba(255,255,255,0.92)" }), /* @__PURE__ */ h("rect", { x: "150", y: "53", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.32)" }), /* @__PURE__ */ h("rect", { x: "164", y: "53", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.20)" }), /* @__PURE__ */ h("rect", { x: "178", y: "53", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.32)" }), /* @__PURE__ */ h("rect", { x: "150", y: "67", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.20)" }), /* @__PURE__ */ h("rect", { x: "164", y: "67", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.42)" }), /* @__PURE__ */ h("rect", { x: "178", y: "67", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.20)" }), /* @__PURE__ */ h("rect", { x: "150", y: "81", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.32)" }), /* @__PURE__ */ h("rect", { x: "164", y: "81", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.20)" }), /* @__PURE__ */ h("rect", { x: "178", y: "81", width: "10", height: "10", rx: "2", fill: "rgba(255,255,255,0.32)" }), /* @__PURE__ */ h("circle", { cx: "75", cy: "83", r: "6", fill: "var(--dsw-alias-bg-layer-1)", stroke: "var(--dsw-alias-border-l2)", strokeWidth: "1.5" }), /* @__PURE__ */ h("circle", { cx: "225", cy: "83", r: "6", fill: "var(--dsw-alias-bg-layer-1)", stroke: "var(--dsw-alias-border-l2)", strokeWidth: "1.5" }), /* @__PURE__ */ h("rect", { x: "112", y: "117", width: "34", height: "5", rx: "2.5", fill: "var(--dsw-alias-border-l2)" }), /* @__PURE__ */ h("rect", { x: "154", y: "117", width: "34", height: "5", rx: "2.5", fill: "var(--dsw-alias-border-l2)" }));
    }
    function Cover({ game, t }) {
      const system = systemOf(game) || SYSTEMS.snes;
      const coverStyle = {
        "--dgc-cover-a": system.colors[0],
        "--dgc-cover-b": system.colors[1]
      };
      return /* @__PURE__ */ h("div", { className: "dgc-cover", style: coverStyle }, /* @__PURE__ */ h("div", { className: "dgc-cover-fallback", "aria-hidden": "true" }, /* @__PURE__ */ h("span", { className: "dgc-cover-mark" }, system.mark)), game.cover ? /* @__PURE__ */ h(
        "img",
        {
          className: "dgc-cover-image",
          src: game.cover,
          alt: "",
          draggable: false,
          onError: (event) => {
            event.currentTarget.style.display = "none";
          }
        }
      ) : null, /* @__PURE__ */ h("span", { className: "dgc-cover-tag" }, system.label), game.sample ? /* @__PURE__ */ h("span", { className: "dgc-cover-sample" }, t("sampleBadge")) : null);
    }
    function LibraryView({ t, onPlay, focusOnMount = false }) {
      const [games, setGames] = useState(null);
      const [autoIds, setAutoIds] = useState([]);
      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState("");
      const [importState, setImportState] = useState(null);
      const [importErrors, setImportErrors] = useState([]);
      const [notice, setNotice] = useState(null);
      const [dragging, setDragging] = useState(false);
      const [sampleBusy, setSampleBusy] = useState(false);
      const [deleteTarget, setDeleteTarget] = useState(null);
      const [deleteBusy, setDeleteBusy] = useState(false);
      const [focusAfterDelete, setFocusAfterDelete] = useState(false);
      const [catalogOpen, setCatalogOpen] = useState(false);
      const [catalog, setCatalog] = useState(null);
      const [catalogLoading, setCatalogLoading] = useState(false);
      const [catalogError, setCatalogError] = useState("");
      const [catalogBusyId, setCatalogBusyId] = useState("");
      const inputRef = useRef(null);
      const titleRef = useRef(null);
      const focusHandledRef = useRef(false);
      const dragDepth = useRef(0);
      const busy = importState !== null || sampleBusy;
      const notify = useCallback((text, kind = "success") => {
        setNotice({ id: `${Date.now()}-${Math.random()}`, kind, text });
      }, []);
      useEffect(() => {
        if (!notice) return void 0;
        const timer = window.setTimeout(() => setNotice(null), notice.kind === "error" ? 8e3 : 4500);
        return () => window.clearTimeout(timer);
      }, [notice]);
      const refresh = useCallback(async (quiet = false) => {
        if (!quiet) setLoading(true);
        try {
          const [rows, autoList] = await Promise.all([listGames(), listAutoGameIds()]);
          setGames(rows);
          setAutoIds(autoList);
          setLoadError("");
        } catch (error) {
          setLoadError(errorMessage(error));
        } finally {
          if (!quiet) setLoading(false);
        }
      }, []);
      useEffect(() => {
        void refresh(false);
      }, [refresh]);
      async function loadCatalog() {
        setCatalogLoading(true);
        setCatalogError("");
        try {
          const response = await fetch(CATALOG_BASE);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          if (!data || !Array.isArray(data.entries)) throw new Error("Unexpected catalog response");
          setCatalog(data);
        } catch (error) {
          setCatalogError(errorMessage(error));
        } finally {
          setCatalogLoading(false);
        }
      }
      function openCatalog() {
        if (busy) return;
        setCatalogOpen(true);
        if (!catalog && !catalogLoading) void loadCatalog();
      }
      async function downloadCatalogEntry(entry) {
        if (catalogBusyId || busy || !entry || !Array.isArray(entry.files)) return;
        setCatalogBusyId(entry.id);
        try {
          const files = [];
          for (const [index, file] of entry.files.entries()) {
            const url = file.asset ? ASSET_BASE + file.asset.split("/").map(encodeURIComponent).join("/") : `${CATALOG_BASE}/${encodeURIComponent(entry.id)}/${index}`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const blob = await response.blob();
            if (blob.size === 0) throw new Error(t("errEmpty", { name: file.fileName }));
            files.push(new File([blob], file.fileName, { type: "application/octet-stream" }));
          }
          setCatalogOpen(false);
          setCatalogBusyId("");
          await importFiles(files);
        } catch (error) {
          notify(t("catalogDownloadError", { title: entry.title, message: errorMessage(error) }), "error");
        } finally {
          setCatalogBusyId("");
        }
      }
      useEffect(() => {
        if (!focusOnMount || games === null || focusHandledRef.current) return void 0;
        focusHandledRef.current = true;
        const frame = window.requestAnimationFrame(() => {
          try {
            titleRef.current?.focus({ preventScroll: true });
          } catch {
          }
        });
        return () => window.cancelAnimationFrame(frame);
      }, [focusOnMount, games]);
      useEffect(() => {
        if (!focusAfterDelete || games === null) return void 0;
        setFocusAfterDelete(false);
        const frame = window.requestAnimationFrame(() => {
          const nextGame = document.querySelector('[data-dgc-game-id] [data-dgc-action="start"], [data-dgc-game-id] [data-dgc-action="continue"]');
          const target = nextGame || document.querySelector('[data-dgc-page="library"] [data-dgc-action="import"]');
          try {
            target?.focus({ preventScroll: true });
          } catch {
          }
        });
        return () => window.cancelAnimationFrame(frame);
      }, [focusAfterDelete, games]);
      function openFilePicker() {
        if (busy) return;
        inputRef.current?.click();
      }
      async function importFiles(picked) {
        const files = Array.from(picked || []);
        if (files.length === 0 || busy) return;
        const existing = Array.isArray(games) ? [...games] : [];
        const errors = [];
        const consumed = /* @__PURE__ */ new Set();
        let added = 0;
        let firstName = "";
        let processed = 0;
        setImportErrors([]);
        for (let i2 = 0; i2 < files.length; i2 += 1) {
          const cueFile = files[i2];
          if (consumed.has(cueFile) || extensionOf(cueFile.name) !== "cue") continue;
          consumed.add(cueFile);
          setImportState({ done: processed, total: files.length, name: cueFile.name });
          let text;
          try {
            text = await cueFile.text();
          } catch (error) {
            errors.push(t("errRead", { name: cueFile.name, message: errorMessage(error) }));
            processed += 1;
            continue;
          }
          const refs = cueFileNames(text);
          if (refs.length === 0) {
            errors.push(t("errCueFormat", { name: cueFile.name }));
            processed += 1;
            continue;
          }
          const companions = [];
          let missing = "";
          for (const ref of refs) {
            const found = files.find((file) => file.name.toLowerCase() === ref.toLowerCase());
            if (!found) {
              missing = ref;
              break;
            }
            if (!companions.includes(found)) companions.push(found);
          }
          companions.forEach((file) => consumed.add(file));
          if (missing) {
            errors.push(t("errCueMissing", { name: cueFile.name, file: missing }));
            processed += companions.length + 1;
            continue;
          }
          const group = [cueFile, ...companions];
          const empty = group.find((file) => file.size === 0);
          if (empty) {
            errors.push(t("errEmpty", { name: empty.name }));
            processed += group.length;
            continue;
          }
          const tooBig = group.find((file) => file.size > MAX_ROM_BYTES);
          const totalSize = group.reduce((sum, file) => sum + file.size, 0);
          if (tooBig) {
            errors.push(t("errTooLarge", { name: tooBig.name }));
            processed += group.length;
            continue;
          }
          if (totalSize > MAX_ROM_BYTES) {
            errors.push(t("errTooLarge", { name: cueFile.name }));
            processed += group.length;
            continue;
          }
          if (existing.some((game2) => game2.fileName.toLowerCase() === cueFile.name.toLowerCase() && game2.size === totalSize)) {
            errors.push(t("errDuplicate", { name: cueFile.name }));
            processed += group.length;
            continue;
          }
          const game = {
            id: newGameId(),
            name: displayNameOf(cueFile.name),
            fileName: cueFile.name,
            system: "psx",
            size: totalSize,
            addedAt: Date.now(),
            lastPlayedAt: null,
            sample: false,
            cover: null
          };
          try {
            const safeCueName = emulatorRomFileName(game);
            const base = safeCueName.replace(/\.cue$/i, "");
            const mapping = /* @__PURE__ */ new Map();
            for (const [index, companion] of companions.entries()) {
              const ext = (extensionOf(companion.name) || "bin").replace(/[^a-z0-9]/g, "") || "bin";
              mapping.set(companion.name.toLowerCase(), `${base}-track-${index + 1}.${ext}`);
            }
            const outFiles = [{
              fileName: safeCueName,
              data: new TextEncoder().encode(rewriteCueReferences(text, mapping)).buffer
            }];
            for (const companion of companions) {
              outFiles.push({
                fileName: mapping.get(companion.name.toLowerCase()),
                data: await companion.arrayBuffer()
              });
            }
            await addGameFiles(game, outFiles);
            existing.push(game);
            added += 1;
            if (added === 1) firstName = game.name;
          } catch (error) {
            errors.push(t("errSave", { name: cueFile.name, message: errorMessage(error) }));
          }
          processed += group.length;
        }
        for (let i2 = 0; i2 < files.length; i2 += 1) {
          const file = files[i2];
          if (consumed.has(file)) continue;
          consumed.add(file);
          processed += 1;
          setImportState({ done: processed, total: files.length, name: file.name });
          let system = detectSystem(file.name);
          if (!system) {
            errors.push(t("errUnsupported", { name: file.name }));
            continue;
          }
          if (file.size === 0) {
            errors.push(t("errEmpty", { name: file.name }));
            continue;
          }
          if (file.size > MAX_ROM_BYTES) {
            errors.push(t("errTooLarge", { name: file.name }));
            continue;
          }
          if (existing.some((game2) => game2.fileName.toLowerCase() === file.name.toLowerCase() && game2.size === file.size)) {
            errors.push(t("errDuplicate", { name: file.name }));
            continue;
          }
          let bytes;
          try {
            bytes = await file.arrayBuffer();
          } catch (error) {
            errors.push(t("errRead", { name: file.name, message: errorMessage(error) }));
            continue;
          }
          if (system.id === "md" && extensionOf(file.name) === "bin") {
            try {
              const probe = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 1024 * 1024));
              if (detectPlayStationImage(probe, bytes.byteLength)) system = SYSTEMS.psx;
            } catch {
            }
          }
          const game = {
            id: newGameId(),
            name: displayNameOf(file.name),
            fileName: file.name,
            system: system.id,
            size: file.size,
            addedAt: Date.now(),
            lastPlayedAt: null,
            sample: false,
            cover: null
          };
          try {
            await addGame(game, bytes);
          } catch (error) {
            errors.push(t("errSave", { name: file.name, message: errorMessage(error) }));
            continue;
          }
          existing.push(game);
          added += 1;
          if (added === 1) firstName = game.name;
        }
        setImportState(null);
        setImportErrors(errors);
        await refresh(true);
        if (added > 0) {
          if (errors.length > 0) notify(t("importDoneWithSkips", { count: added, skipped: errors.length }), "info");
          else if (added === 1) notify(t("importDoneOne", { name: firstName }));
          else notify(t("importDoneMany", { count: added }));
        }
      }
      function handleFileInput(event) {
        const picked = Array.from(event.target.files || []);
        event.target.value = "";
        void importFiles(picked);
      }
      function hasFiles(event) {
        const types = event.dataTransfer && event.dataTransfer.types;
        return Boolean(types && Array.from(types).includes("Files"));
      }
      function handleDragEnter(event) {
        if (busy || !hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }
      function handleDragOver(event) {
        if (busy || !hasFiles(event)) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      }
      function handleDragLeave(event) {
        if (!hasFiles(event)) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }
      function handleDrop(event) {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        if (busy) return;
        void importFiles(Array.from(event.dataTransfer.files || []));
      }
      async function playSample() {
        if (busy || importState) return;
        setSampleBusy(true);
        try {
          let sample = await getGame(SAMPLE_GAME.id);
          if (!sample) {
            const response = await fetch(`${ASSET_BASE}samples/${SAMPLE_GAME.fileName}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const bytes = await response.arrayBuffer();
            sample = {
              id: SAMPLE_GAME.id,
              name: SAMPLE_GAME.name,
              fileName: SAMPLE_GAME.fileName,
              system: SAMPLE_GAME.system,
              size: bytes.byteLength,
              addedAt: Date.now(),
              lastPlayedAt: null,
              sample: true,
              cover: null
            };
            await addGame(sample, bytes);
            onPlay(sample, false);
            return;
          }
          const auto = await getAutoState(sample.id);
          onPlay(sample, Boolean(auto));
        } catch (error) {
          notify(t("sampleFailed", { message: errorMessage(error) }), "error");
        } finally {
          setSampleBusy(false);
        }
      }
      async function startFresh(game) {
        if (busy) return;
        onPlay(game, false);
      }
      async function confirmDelete() {
        if (!deleteTarget || deleteBusy) return;
        const target = deleteTarget;
        setDeleteBusy(true);
        try {
          await deleteGame(target.id);
          setDeleteTarget(null);
          await refresh(true);
          setFocusAfterDelete(true);
          notify(t("deleteDone", { name: target.name }));
        } catch (error) {
          setDeleteTarget(null);
          setFocusAfterDelete(true);
          notify(t("deleteFailed", { message: errorMessage(error) }), "error");
        } finally {
          setDeleteBusy(false);
        }
      }
      function renderCard(game) {
        const canResume = autoIds.includes(game.id);
        const playedText = game.lastPlayedAt ? t("lastPlayed", { time: relativeTime(game.lastPlayedAt, t) }) : t("neverPlayed");
        return /* @__PURE__ */ h("article", { className: "dgc-card", key: game.id, "data-dgc-game-id": game.id }, /* @__PURE__ */ h(Cover, { game, t }), /* @__PURE__ */ h("div", { className: "dgc-card-body" }, /* @__PURE__ */ h("h3", { className: "dgc-card-title", title: game.name }, game.name), /* @__PURE__ */ h("p", { className: "dgc-card-file", title: game.fileName }, game.fileName, " \xB7 ", formatBytes(game.size)), /* @__PURE__ */ h("p", { className: `dgc-card-meta${canResume ? " dgc-can-resume" : ""}` }, canResume ? t("resumeReady") : playedText), /* @__PURE__ */ h("div", { className: "dgc-card-actions" }, /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn dgc-btn-primary",
            "data-dgc-action": canResume ? "continue" : "start",
            "aria-label": t(canResume ? "continueNamed" : "startNamed", { name: game.name }),
            onClick: () => onPlay(game, canResume),
            disabled: busy
          },
          /* @__PURE__ */ h(Icon, { name: "play", size: 13 }),
          canResume ? t("continueGame") : t("startGame")
        ), canResume ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            "data-dgc-action": "start-fresh",
            title: t("startFreshHint"),
            "aria-label": t("startFreshNamed", { name: game.name }),
            onClick: () => {
              void startFresh(game);
            },
            disabled: busy
          },
          t("startFresh")
        ) : null, /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn dgc-btn-icon dgc-btn-danger",
            "aria-label": t("deleteNamed", { name: game.name }),
            title: t("deleteNamed", { name: game.name }),
            "data-dgc-action": "delete-game",
            onClick: () => setDeleteTarget(game),
            disabled: busy
          },
          /* @__PURE__ */ h(Icon, { name: "trash", size: 15 })
        ))));
      }
      function renderBody() {
        if (games === null && loading) {
          return /* @__PURE__ */ h("div", { className: "dgc-state", role: "status", "aria-live": "polite" }, /* @__PURE__ */ h(Spinner, null), /* @__PURE__ */ h("p", { className: "dgc-state-copy" }, t("libraryLoading")));
        }
        if (games === null) {
          return /* @__PURE__ */ h("section", { className: "dgc-state dgc-state-error", role: "alert" }, /* @__PURE__ */ h("h2", { className: "dgc-state-title" }, t("libraryErrorTitle")), /* @__PURE__ */ h("p", { className: "dgc-state-copy" }, t("libraryErrorBody", { message: loadError })), /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: () => {
            void refresh(false);
          } }, /* @__PURE__ */ h(Icon, { name: "refresh", size: 14 }), " ", t("retry")));
        }
        if (games.length === 0) {
          return /* @__PURE__ */ h("section", { className: "dgc-empty", "aria-labelledby": "dgc-empty-title" }, /* @__PURE__ */ h("div", { className: "dgc-empty-art" }, /* @__PURE__ */ h(EmptyArtwork, null)), /* @__PURE__ */ h("h2", { id: "dgc-empty-title", className: "dgc-empty-title" }, t("emptyTitle")), /* @__PURE__ */ h("p", { className: "dgc-empty-copy" }, t("emptyBody")), /* @__PURE__ */ h("div", { className: "dgc-empty-actions" }, /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-btn dgc-btn-primary",
              "data-dgc-action": "import",
              onClick: openFilePicker,
              disabled: busy
            },
            /* @__PURE__ */ h(Icon, { name: "plus" }),
            " ",
            t("importButton")
          ), /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-btn",
              "data-dgc-action": "sample",
              onClick: () => {
                void playSample();
              },
              disabled: busy
            },
            sampleBusy ? /* @__PURE__ */ h(Spinner, { small: true }) : /* @__PURE__ */ h(Icon, { name: "play", size: 14 }),
            " ",
            sampleBusy ? t("sampleBusy") : t("sampleButton")
          ), /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-btn",
              "data-dgc-action": "catalog",
              onClick: openCatalog,
              disabled: busy
            },
            /* @__PURE__ */ h(Icon, { name: "download", size: 14 }),
            " ",
            t("catalogButton")
          )), /* @__PURE__ */ h("p", { className: "dgc-empty-hint" }, t("emptyHint")), /* @__PURE__ */ h("div", { className: "dgc-chips", role: "list", "aria-label": t("supportedLabel") }, SYSTEM_LIST.map((system) => /* @__PURE__ */ h("span", { className: "dgc-chip", role: "listitem", key: system.id }, system.label))));
        }
        return /* @__PURE__ */ h("section", { "aria-labelledby": "dgc-library-heading" }, /* @__PURE__ */ h("div", { className: "dgc-section-head" }, /* @__PURE__ */ h("h2", { id: "dgc-library-heading", className: "dgc-section-title" }, t("libraryHeading")), /* @__PURE__ */ h("span", { className: "dgc-section-count" }, t("libraryCount", { count: games.length }))), /* @__PURE__ */ h("div", { className: "dgc-grid" }, games.map(renderCard)));
      }
      const showHeaderActions = Array.isArray(games) && games.length > 0;
      const percent = importState ? Math.round(importState.done / Math.max(1, importState.total) * 100) : 0;
      return /* @__PURE__ */ h(
        "div",
        {
          className: "dgc-page",
          "data-dgc-page": "library",
          onDragEnter: handleDragEnter,
          onDragOver: handleDragOver,
          onDragLeave: handleDragLeave,
          onDrop: handleDrop
        },
        /* @__PURE__ */ h("style", null, CSS),
        /* @__PURE__ */ h("div", { className: "dgc-inner" }, /* @__PURE__ */ h("header", { className: "dgc-hero" }, /* @__PURE__ */ h("div", { className: "dgc-hero-copy" }, /* @__PURE__ */ h("p", { className: "dgc-kicker" }, "DSH ARCADE"), /* @__PURE__ */ h("h1", { ref: titleRef, className: "dgc-title", tabIndex: -1 }, t("title")), /* @__PURE__ */ h("p", { className: "dgc-subtitle" }, t("subtitle"))), showHeaderActions ? /* @__PURE__ */ h("div", { className: "dgc-hero-actions" }, /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn dgc-btn-primary",
            "data-dgc-action": "import",
            onClick: openFilePicker,
            disabled: busy
          },
          /* @__PURE__ */ h(Icon, { name: "plus" }),
          " ",
          importState ? t("importBusy") : t("importButton")
        ), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            "data-dgc-action": "catalog",
            onClick: openCatalog,
            disabled: busy
          },
          /* @__PURE__ */ h(Icon, { name: "download", size: 14 }),
          " ",
          t("catalogButton")
        ), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            "data-dgc-action": "sample",
            onClick: () => {
              void playSample();
            },
            disabled: busy
          },
          sampleBusy ? /* @__PURE__ */ h(Spinner, { small: true }) : /* @__PURE__ */ h(Icon, { name: "play", size: 14 }),
          " ",
          sampleBusy ? t("sampleBusy") : t("sampleButton")
        )) : null), /* @__PURE__ */ h("div", { className: "dgc-privacy" }, /* @__PURE__ */ h(Icon, { name: "lock", size: 15 }), /* @__PURE__ */ h("span", null, t("privacy"))), importState ? /* @__PURE__ */ h("div", { className: "dgc-progress", role: "status", "aria-live": "polite" }, /* @__PURE__ */ h("div", { className: "dgc-progress-head" }, /* @__PURE__ */ h(Spinner, { small: true }), /* @__PURE__ */ h("span", null, t("importingStatus", { done: importState.done, total: importState.total, name: importState.name }))), /* @__PURE__ */ h(
          "div",
          {
            className: "dgc-progress-track",
            role: "progressbar",
            "aria-valuemin": 0,
            "aria-valuemax": importState.total,
            "aria-valuenow": importState.done
          },
          /* @__PURE__ */ h("span", { className: "dgc-progress-fill", style: { width: `${percent}%` } })
        )) : null, importErrors.length > 0 ? /* @__PURE__ */ h("div", { className: "dgc-alert", role: "alert" }, /* @__PURE__ */ h("div", { className: "dgc-alert-head" }, /* @__PURE__ */ h("span", null, t("importFailedHeading")), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-icon-btn",
            onClick: () => setImportErrors([]),
            "aria-label": t("dismiss")
          },
          /* @__PURE__ */ h(Icon, { name: "x", size: 14 })
        )), /* @__PURE__ */ h("ul", { className: "dgc-alert-list" }, importErrors.map((message, index) => /* @__PURE__ */ h("li", { key: index }, message)))) : null, loadError && games !== null ? /* @__PURE__ */ h("div", { className: "dgc-alert", role: "alert" }, /* @__PURE__ */ h("div", { className: "dgc-alert-head" }, /* @__PURE__ */ h("span", null, t("libraryErrorTitle")), /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: () => {
          void refresh(false);
        } }, t("retry"))), /* @__PURE__ */ h("p", { className: "dgc-dialog-copy" }, t("libraryErrorBody", { message: loadError }))) : null, renderBody(), /* @__PURE__ */ h("footer", { className: "dgc-footer" }, /* @__PURE__ */ h("span", null, t("footerCores")), /* @__PURE__ */ h("span", null, t("footerSample")))),
        dragging ? /* @__PURE__ */ h("div", { className: "dgc-drop-overlay", "aria-hidden": "true" }, /* @__PURE__ */ h(Icon, { name: "plus", size: 24 }), /* @__PURE__ */ h("strong", null, t("dropTitle")), /* @__PURE__ */ h("span", null, t("dropBody"))) : null,
        deleteTarget ? /* @__PURE__ */ h(
          ConfirmDialog,
          {
            t,
            title: t("deleteTitle", { name: deleteTarget.name }),
            body: t("deleteBody"),
            confirmLabel: t("confirmDelete"),
            busyLabel: t("deleteBusy"),
            busy: deleteBusy,
            danger: true,
            onCancel: () => {
              if (!deleteBusy) setDeleteTarget(null);
            },
            onConfirm: () => {
              void confirmDelete();
            },
            testId: "delete-game"
          }
        ) : null,
        catalogOpen ? /* @__PURE__ */ h(
          CatalogDialog,
          {
            t,
            catalog,
            loading: catalogLoading,
            error: catalogError,
            busyId: catalogBusyId,
            onClose: () => {
              if (!catalogBusyId) setCatalogOpen(false);
            },
            onRetry: () => {
              void loadCatalog();
            },
            onDownload: (entry) => {
              void downloadCatalogEntry(entry);
            }
          }
        ) : null,
        notice ? /* @__PURE__ */ h(Toast, { notice, onClose: () => setNotice(null), t }) : null,
        /* @__PURE__ */ h(
          "input",
          {
            ref: inputRef,
            type: "file",
            multiple: true,
            onChange: handleFileInput,
            style: { display: "none" },
            tabIndex: -1,
            "aria-hidden": "true",
            "data-dgc-file-input": "true"
          }
        )
      );
    }
    function PlayerView({ game, resume, t, onExit }) {
      const system = systemOf(game) || SYSTEMS.snes;
      const canvasRef = useRef(null);
      const rootRef = useRef(null);
      const emuRef = useRef(null);
      const queueRef = useRef(Promise.resolve());
      const endedRef = useRef(false);
      const resumeAfterSavesRef = useRef(false);
      const resumeAfterResetRef = useRef(false);
      const autoPausedForVisibilityRef = useRef(false);
      const savesDialogRef = useRef(null);
      const resetDialogRef = useRef(null);
      const [phase, setPhase] = useState("loading");
      const [error, setError] = useState("");
      const [attempt, setAttempt] = useState(0);
      const [shouldResume, setShouldResume] = useState(Boolean(resume));
      const [paused, setPaused] = useState(false);
      const [muted, setMuted] = useState(false);
      const [isFullscreen, setIsFullscreen] = useState(false);
      const [canvasFocused, setCanvasFocused] = useState(false);
      const [leaving, setLeaving] = useState(false);
      const [notice, setNotice] = useState(null);
      const [savesOpen, setSavesOpen] = useState(false);
      const [saveStates, setSaveStates] = useState([]);
      const [saveStatesLoading, setSaveStatesLoading] = useState(false);
      const [saveStatesError, setSaveStatesError] = useState("");
      const [slotBusy, setSlotBusy] = useState(0);
      const [loadBusySlot, setLoadBusySlot] = useState(0);
      const [deleteBusySlot, setDeleteBusySlot] = useState(0);
      const [confirmDeleteSlot, setConfirmDeleteSlot] = useState(0);
      const [resetOpen, setResetOpen] = useState(false);
      const [resetBusy, setResetBusy] = useState(false);
      const [autoSaveError, setAutoSaveError] = useState(false);
      const ready = phase === "ready";
      const savesBusy = slotBusy !== 0 || loadBusySlot !== 0 || deleteBusySlot !== 0;
      const controls = CONTROLS[system.id] || [];
      const runSerial = useCallback((task) => {
        const next = queueRef.current.then(task, task);
        queueRef.current = next.then(() => void 0, () => void 0);
        return next;
      }, []);
      const focusCanvasSoon = useCallback(() => {
        window.setTimeout(() => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          try {
            canvas.focus({ preventScroll: true });
          } catch {
            try {
              canvas.focus();
            } catch {
            }
          }
        }, 70);
      }, []);
      function focusSlotControlSoon(slot, attribute) {
        window.setTimeout(() => {
          const element = document.querySelector(`[${attribute}="${slot}"]`);
          try {
            element?.focus({ preventScroll: true });
          } catch {
          }
        }, 40);
      }
      const notify = useCallback((text, kind = "success") => {
        setNotice({ id: `${Date.now()}-${Math.random()}`, kind, text });
      }, []);
      function noteAutoSaveFailure(error2) {
        console.warn("[dsh-game-center] Automatic save failed", error2);
        setAutoSaveError(true);
      }
      useEffect(() => {
        if (!notice) return void 0;
        const timer = window.setTimeout(() => setNotice(null), notice.kind === "error" ? 8e3 : 4500);
        return () => window.clearTimeout(timer);
      }, [notice]);
      async function captureSram(emu, attempts = 8) {
        try {
          const inner = emu.getEmulator();
          const fs = emu.getEmscriptenFS();
          const path2 = inner.sramFilePath;
          if (typeof inner.callCommand === "function") inner.callCommand("_cmd_savefiles");
          for (let i2 = 0; i2 < attempts; i2 += 1) {
            try {
              const data = fs.readFile(path2);
              if (data && data.byteLength > 0) {
                return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
              }
            } catch {
            }
            if (i2 + 1 < attempts) await new Promise((resolve) => window.setTimeout(resolve, 40));
          }
        } catch (error2) {
          noteAutoSaveFailure(error2);
        }
        return null;
      }
      async function captureAutoState(emu, gameId) {
        if (!emu || emu.getStatus() === "terminated") return null;
        try {
          const { state, thumbnail } = await captureEmulatorState(emu);
          const data = await state.arrayBuffer();
          const thumb = thumbnail ? await blobToDataUrl(thumbnail) : null;
          await putAutoState(gameId, data, thumb);
          setAutoSaveError(false);
          return thumb;
        } catch (error2) {
          noteAutoSaveFailure(error2);
          return null;
        }
      }
      async function captureCover(emu, gameId) {
        if (!emu || emu.getStatus() === "terminated") return;
        try {
          const shot = await captureEmulatorScreenshot(emu);
          if (hasModernStateApi(emu) && !await screenshotHasContent(shot)) {
            console.warn("[dsh-game-center] Skipping a blank N64/NDS cover screenshot");
            return;
          }
          const cover = await blobToDataUrl(shot);
          await setGameCover(gameId, cover);
        } catch (error2) {
          console.warn("[dsh-game-center] Could not save the cover screenshot", error2);
        }
      }
      async function persistForExit(emu, gameId) {
        try {
          if (emu.getStatus() === "running") emu.pause();
        } catch {
        }
        const sram = await captureSram(emu);
        if (sram) {
          try {
            await putSram(gameId, sram);
          } catch (error2) {
            noteAutoSaveFailure(error2);
          }
        }
        const autoThumb = await captureAutoState(emu, gameId);
        if (autoThumb) {
          try {
            await setGameCover(gameId, autoThumb);
          } catch (error2) {
            console.warn("[dsh-game-center] Could not use the auto-save thumbnail as the cover", error2);
          }
        } else {
          await captureCover(emu, gameId);
        }
      }
      async function checkpoint(emu, gameId) {
        if (!emu || emu.getStatus() === "terminated" || endedRef.current) return;
        const sram = await captureSram(emu);
        if (sram) {
          try {
            await putSram(gameId, sram);
          } catch (error2) {
            noteAutoSaveFailure(error2);
          }
        }
        await captureAutoState(emu, gameId);
      }
      useEffect(() => {
        let cancelled = false;
        let booted = false;
        const abort = new AbortController();
        const timers = [];
        const rootEl = rootRef.current;
        const gameId = game.id;
        endedRef.current = false;
        resumeAfterSavesRef.current = false;
        resumeAfterResetRef.current = false;
        autoPausedForVisibilityRef.current = false;
        setPhase("loading");
        setError("");
        setPaused(false);
        setMuted(false);
        setCanvasFocused(false);
        setSavesOpen(false);
        setResetOpen(false);
        setAutoSaveError(false);
        setLeaving(false);
        async function boot() {
          let emu = null;
          try {
            const [romRecord, sramRecord, autoRecord] = await Promise.all([
              getRom(gameId),
              getSram(gameId),
              shouldResume ? getAutoState(gameId) : Promise.resolve(null)
            ]);
            if (cancelled) return;
            const hasRomFiles = Boolean(romRecord && Array.isArray(romRecord.files) && romRecord.files.length > 0);
            if (!romRecord || !romRecord.data && !hasRomFiles) throw new Error(t("playerErrorRomMissing"));
            const coreJs = new URL(`${ASSET_BASE}cores/${system.core}_libretro.js`, window.location.origin).href;
            const coreWasm = new URL(`${ASSET_BASE}cores/${system.core}_libretro.wasm`, window.location.origin).href;
            let romFiles = hasRomFiles ? romRecord.files.map((file) => ({
              fileName: file.fileName,
              fileContent: new Blob([file.data])
            })) : {
              fileName: emulatorRomFileName(game),
              fileContent: new Blob([romRecord.data])
            };
            if (system.id === "psx" && !hasRomFiles && extensionOf(game.fileName) === "bin") {
              const probe = new Uint8Array(romRecord.data, 0, Math.min(romRecord.data.byteLength, 1024 * 1024));
              const image = detectPlayStationImage(probe, romRecord.data.byteLength);
              if (image) {
                const binFileName = emulatorRomFileName(game);
                const cueFileName = binFileName.replace(/\.bin$/i, ".cue");
                const cueText = `FILE "${binFileName}" BINARY
  TRACK 01 ${image.mode}
    INDEX 01 00:00:00
`;
                romFiles = [
                  { fileName: cueFileName, fileContent: new Blob([cueText], { type: "text/plain" }) },
                  { fileName: binFileName, fileContent: new Blob([romRecord.data]) }
                ];
              }
            }
            const biosFiles = [];
            if (system.id === "psx") {
              try {
                const response = await fetch(new URL(`${ASSET_BASE}system/openbios.bin`, window.location.origin));
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                biosFiles.push({ fileName: "scph5501.bin", fileContent: await response.blob() });
              } catch (biosError) {
                throw new Error(t("biosFetchFailed", { message: errorMessage(biosError) }));
              }
              if (cancelled) return;
            }
            const sramBlob = sramRecord && sramRecord.data && sramRecord.data.byteLength > 0 ? new Blob([sramRecord.data]) : void 0;
            const stateBlob = autoRecord && autoRecord.data && autoRecord.data.byteLength > 0 ? new Blob([autoRecord.data]) : void 0;
            const hasModernState = Boolean(system.modernState);
            emu = await Nostalgist.launch({
              element: canvasRef.current,
              core: { name: system.core, js: coreJs, wasm: coreWasm },
              rom: romFiles,
              ...biosFiles.length > 0 ? { bios: biosFiles } : {},
              sram: sramBlob,
              state: hasModernState ? void 0 : stateBlob,
              size: "auto",
              respondToGlobalEvents: false,
              emscriptenModule: { parent: canvasRef.current.parentElement },
              retroarchConfig: {
                input_player1_a: "x",
                input_player1_b: "z",
                input_player1_x: "s",
                input_player1_y: "a",
                input_player1_l: "q",
                input_player1_r: "w",
                input_player1_l2: "e",
                input_player1_r2: "c",
                input_player1_r_x_plus: "l",
                input_player1_r_x_minus: "j",
                input_player1_r_y_plus: "i",
                input_player1_r_y_minus: "k",
                input_player1_select: "rshift",
                input_player1_start: "enter",
                input_player1_up: "up",
                input_player1_down: "down",
                input_player1_left: "left",
                input_player1_right: "right",
                input_player1_analog_dpad_mode: 1,
                autosave_interval: 10,
                savestate_auto_load: true,
                savestate_thumbnail_enable: true,
                video_smooth: false,
                system_directory: "/home/web_user/retroarch/userdata/system"
              },
              retroarchCoreConfig: system.id === "psx" ? { pcsx_rearmed_bios: "auto", pcsx_rearmed_show_bios_bootlogo: "false" } : {},
              onLog: (event) => {
                if (event && (event.level === "error" || event.level === "warn")) {
                  console.warn("[dsh-game-center]", event.message);
                }
              },
              signal: abort.signal
            });
            if (cancelled) {
              try {
                emu.exit({ removeCanvas: false });
              } catch {
              }
              return;
            }
            if (stateBlob && hasModernState) {
              await restoreEmulatorState(emu, await stateBlob.arrayBuffer());
              if (cancelled) {
                try {
                  emu.exit({ removeCanvas: false });
                } catch {
                }
                return;
              }
            }
            booted = true;
            emuRef.current = emu;
            setPhase("ready");
            setPaused(false);
            if (stateBlob) notify(t("resumedProgress"));
            focusCanvasSoon();
            timers.push(window.setInterval(() => {
              if (endedRef.current || emuRef.current !== emu || emu.getStatus() !== "running") return;
              void runSerial(async () => {
                if (emu.getStatus() === "terminated" || endedRef.current) return;
                const sram = await captureSram(emu);
                if (sram) await putSram(gameId, sram);
              }).catch((error2) => noteAutoSaveFailure(error2));
            }, 3e4));
            timers.push(window.setInterval(() => {
              if (endedRef.current || emuRef.current !== emu || emu.getStatus() !== "running") return;
              void runSerial(() => captureAutoState(emu, gameId)).catch((error2) => noteAutoSaveFailure(error2));
            }, 6e4));
          } catch (launchError) {
            if (cancelled) return;
            console.error("[dsh-game-center] Could not start the emulator", launchError);
            setError(errorMessage(launchError));
            setPhase("error");
            if (emu) {
              try {
                emu.exit({ removeCanvas: false });
              } catch {
              }
            }
            if (emuRef.current === emu) emuRef.current = null;
          }
        }
        void boot();
        return () => {
          cancelled = true;
          if (!booted) abort.abort();
          for (const id2 of timers) window.clearInterval(id2);
          const emu = emuRef.current;
          if (emu && emuRef.current === emu) emuRef.current = null;
          if (emu && !endedRef.current) {
            endedRef.current = true;
            void runSerial(async () => {
              await persistForExit(emu, gameId);
              try {
                emu.exit({ removeCanvas: false });
              } catch (error2) {
                console.warn("[dsh-game-center] Could not release the emulator", error2);
              }
            }).catch((error2) => console.warn("[dsh-game-center] Could not save before leaving", error2));
          }
          if (rootEl && document.fullscreenElement === rootEl) {
            document.exitFullscreen().catch(() => {
            });
          }
        };
      }, [game.id, attempt, shouldResume, runSerial, focusCanvasSoon]);
      useEffect(() => {
        const rootEl = rootRef.current;
        function onFullscreenChange() {
          setIsFullscreen(Boolean(rootEl) && document.fullscreenElement === rootEl);
        }
        document.addEventListener("fullscreenchange", onFullscreenChange);
        onFullscreenChange();
        return () => {
          document.removeEventListener("fullscreenchange", onFullscreenChange);
          if (rootEl && document.fullscreenElement === rootEl) {
            document.exitFullscreen().catch(() => {
            });
          }
        };
      }, []);
      useEffect(() => {
        function onVisibilityChange() {
          if (document.visibilityState === "visible") {
            if (autoPausedForVisibilityRef.current) {
              autoPausedForVisibilityRef.current = false;
              const visibleEmu = emuRef.current;
              if (visibleEmu && visibleEmu.getStatus() === "paused") {
                try {
                  visibleEmu.resume();
                  setPaused(false);
                } catch {
                }
              }
            }
            return;
          }
          if (document.visibilityState !== "hidden") return;
          const emu = emuRef.current;
          if (!emu) return;
          if (emu.getStatus() === "running") {
            try {
              emu.pause();
              setPaused(true);
              autoPausedForVisibilityRef.current = true;
            } catch {
            }
          }
          void runSerial(() => checkpoint(emu, game.id)).catch((error2) => {
            console.warn("[dsh-game-center] Could not checkpoint after hiding the page", error2);
          });
        }
        function onPageHide() {
          const emu = emuRef.current;
          if (!emu || endedRef.current) return;
          void runSerial(() => checkpoint(emu, game.id)).catch(() => {
          });
        }
        document.addEventListener("visibilitychange", onVisibilityChange);
        window.addEventListener("pagehide", onPageHide);
        return () => {
          document.removeEventListener("visibilitychange", onVisibilityChange);
          window.removeEventListener("pagehide", onPageHide);
        };
      }, [game.id, runSerial]);
      async function loadSaveStates() {
        setSaveStatesLoading(true);
        setSaveStatesError("");
        try {
          setSaveStates(await listManualStates(game.id));
        } catch (loadError) {
          setSaveStatesError(errorMessage(loadError));
        } finally {
          setSaveStatesLoading(false);
        }
      }
      function openSaves() {
        if (!ready) return;
        const emu = emuRef.current;
        resumeAfterSavesRef.current = Boolean(emu && emu.getStatus() === "running");
        if (resumeAfterSavesRef.current) {
          try {
            emu.pause();
            setPaused(true);
          } catch {
          }
        }
        setConfirmDeleteSlot(0);
        setSavesOpen(true);
        void loadSaveStates();
      }
      function closeSaves() {
        if (savesBusy) return;
        setSavesOpen(false);
        setConfirmDeleteSlot(0);
        if (resumeAfterSavesRef.current) {
          resumeAfterSavesRef.current = false;
          try {
            emuRef.current?.resume();
            setPaused(false);
          } catch {
          }
        }
        focusCanvasSoon();
      }
      function safeCloseSaves() {
        if (savesBusy) return;
        closeSaves();
      }
      async function saveToSlot(slot) {
        const emu = emuRef.current;
        if (!emu || !ready || savesBusy) return;
        setSlotBusy(slot);
        try {
          const { state, thumbnail } = await runSerial(() => captureEmulatorState(emu));
          const data = await state.arrayBuffer();
          const thumb = thumbnail ? await blobToDataUrl(thumbnail) : null;
          await putManualState(game.id, slot, data, thumb);
          await loadSaveStates();
          notify(t("savedSlot", { n: slot }));
        } catch (saveError) {
          notify(t("saveFailed", { message: errorMessage(saveError) }), "error");
        } finally {
          setSlotBusy(0);
        }
      }
      async function loadSlot(slot) {
        const emu = emuRef.current;
        const record = saveStates.find((state) => state.slot === slot);
        if (!emu || !ready || !record || savesBusy) return;
        setLoadBusySlot(slot);
        try {
          await runSerial(() => restoreEmulatorState(emu, record.data));
          notify(t("loadedSlot", { n: slot }));
        } catch (loadError) {
          notify(t("loadFailed", { message: errorMessage(loadError) }), "error");
        } finally {
          setLoadBusySlot(0);
        }
      }
      async function deleteSlot(slot) {
        if (savesBusy) return;
        setDeleteBusySlot(slot);
        try {
          await deleteManualState(game.id, slot);
          setConfirmDeleteSlot(0);
          await loadSaveStates();
          focusSlotControlSoon(slot, "data-dgc-save-slot");
          notify(t("deleteSlotDone", { n: slot }));
        } catch (deleteError) {
          notify(t("deleteSlotFailed", { message: errorMessage(deleteError) }), "error");
        } finally {
          setDeleteBusySlot(0);
        }
      }
      function openReset() {
        if (!ready) return;
        const emu = emuRef.current;
        resumeAfterResetRef.current = Boolean(emu && emu.getStatus() === "running");
        if (resumeAfterResetRef.current) {
          try {
            emu.pause();
            setPaused(true);
          } catch {
          }
        }
        setResetOpen(true);
      }
      function cancelReset() {
        if (resetBusy) return;
        setResetOpen(false);
        if (resumeAfterResetRef.current) {
          resumeAfterResetRef.current = false;
          try {
            emuRef.current?.resume();
            setPaused(false);
          } catch {
          }
        }
        focusCanvasSoon();
      }
      async function doReset() {
        const emu = emuRef.current;
        if (!emu || resetBusy) return;
        setResetBusy(true);
        try {
          await runSerial(async () => {
            if (emu.getStatus() !== "terminated") emu.restart();
          });
          resumeAfterResetRef.current = false;
          setResetOpen(false);
          setPaused(false);
          notify(t("resetDone"));
          focusCanvasSoon();
        } catch (resetError) {
          notify(t("resetFailed", { message: errorMessage(resetError) }), "error");
        } finally {
          setResetBusy(false);
        }
      }
      function togglePause() {
        const emu = emuRef.current;
        if (!emu || !ready) return;
        try {
          if (emu.getStatus() === "running") {
            emu.pause();
            setPaused(true);
          } else if (emu.getStatus() === "paused") {
            emu.resume();
            setPaused(false);
          }
          focusCanvasSoon();
        } catch (error2) {
          console.warn("[dsh-game-center] Could not toggle pause", error2);
        }
      }
      function toggleMute() {
        const emu = emuRef.current;
        if (!emu || !ready) return;
        try {
          emu.sendCommand("MUTE");
          setMuted((value) => !value);
          focusCanvasSoon();
        } catch (error2) {
          console.warn("[dsh-game-center] Could not toggle audio", error2);
        }
      }
      async function toggleFullscreen() {
        const element = rootRef.current;
        if (!element) return;
        try {
          if (document.fullscreenElement === element) {
            await document.exitFullscreen();
          } else if (typeof element.requestFullscreen !== "function") {
            notify(t("fullscreenUnsupported"), "error");
            return;
          } else {
            await element.requestFullscreen();
          }
          focusCanvasSoon();
        } catch (fullscreenError) {
          notify(t("fullscreenFailed", { message: errorMessage(fullscreenError) }), "error");
        }
      }
      async function leaveToLibrary() {
        if (leaving) return;
        const emu = emuRef.current;
        if (!emu) {
          endedRef.current = true;
          onExit();
          return;
        }
        setLeaving(true);
        endedRef.current = true;
        try {
          await runSerial(async () => {
            await persistForExit(emu, game.id);
            try {
              emu.exit({ removeCanvas: false });
            } catch (error2) {
              console.warn("[dsh-game-center] Could not release the emulator", error2);
            }
          });
        } catch (error2) {
          console.warn("[dsh-game-center] Could not save before leaving", error2);
          try {
            emu.exit({ removeCanvas: false });
          } catch {
          }
        }
        onExit();
      }
      function retryBoot() {
        setPhase("loading");
        setError("");
        setAttempt((value) => value + 1);
      }
      async function startFreshAfterError() {
        setShouldResume(false);
        setPhase("loading");
        setError("");
        setAttempt((value) => value + 1);
      }
      function handleCanvasKeyDown(event) {
        if (phase !== "ready" || event.metaKey || event.ctrlKey || event.altKey) return;
        if (GAME_KEY_CODES.has(event.code)) event.preventDefault();
      }
      useModalFocus(savesOpen, savesDialogRef, safeCloseSaves, false);
      useModalFocus(resetOpen, resetDialogRef, () => {
        if (!resetBusy) cancelReset();
      }, false);
      useEffect(() => {
        if (!confirmDeleteSlot) return void 0;
        const frame = window.requestAnimationFrame(() => {
          const cancel = document.querySelector(`[data-dgc-cancel-delete-slot="${confirmDeleteSlot}"]`);
          try {
            cancel?.focus({ preventScroll: true });
          } catch {
          }
        });
        return () => window.cancelAnimationFrame(frame);
      }, [confirmDeleteSlot]);
      const stateBySlot = new Map(saveStates.map((state) => [state.slot, state]));
      const modalOpen = savesOpen || resetOpen;
      return /* @__PURE__ */ h(
        "div",
        {
          ref: rootRef,
          className: "dgc-page dgc-player",
          "data-dgc-page": "player",
          "data-dgc-phase": phase,
          "data-dgc-paused": paused ? "true" : "false",
          "data-dgc-fullscreen": isFullscreen ? "true" : "false"
        },
        /* @__PURE__ */ h("style", null, CSS),
        /* @__PURE__ */ h("div", { className: "dgc-inner dgc-player-inner" }, /* @__PURE__ */ h("header", { className: "dgc-player-head" }, /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn dgc-btn-quiet dgc-back",
            onClick: () => {
              void leaveToLibrary();
            },
            disabled: leaving,
            "data-dgc-action": "back"
          },
          /* @__PURE__ */ h(Icon, { name: "back", size: 15 }),
          leaving ? t("leaving") : t("backToLibrary")
        ), /* @__PURE__ */ h("div", { className: "dgc-player-titles" }, /* @__PURE__ */ h("h1", { className: "dgc-player-title", title: game.name }, game.name), /* @__PURE__ */ h("div", { className: "dgc-player-sub" }, /* @__PURE__ */ h("span", null, system.label), /* @__PURE__ */ h("span", { "aria-hidden": "true" }, "\xB7"), /* @__PURE__ */ h("span", null, game.fileName))), ready ? /* @__PURE__ */ h("span", { className: "dgc-status", "data-state": paused ? "paused" : "running" }, /* @__PURE__ */ h("span", { className: "dgc-status-dot", "aria-hidden": "true" }), paused ? t("pausedStatus") : t("runningStatus")) : null), /* @__PURE__ */ h(
          "section",
          {
            className: "dgc-stage",
            "data-dgc-stage": "true",
            style: { aspectRatio: system.aspect, "--dgc-stage-ratio": String(system.ratio) }
          },
          /* @__PURE__ */ h(
            "canvas",
            {
              ref: canvasRef,
              className: "dgc-canvas",
              "data-dgc-canvas": "true",
              tabIndex: ready ? 0 : -1,
              "aria-label": t("canvasLabel", { name: game.name }),
              "aria-hidden": ready ? void 0 : true,
              onFocus: () => setCanvasFocused(true),
              onBlur: () => setCanvasFocused(false),
              onKeyDown: handleCanvasKeyDown
            }
          ),
          phase === "loading" ? /* @__PURE__ */ h("div", { className: "dgc-stage-overlay", role: "status", "aria-live": "polite" }, /* @__PURE__ */ h(Spinner, null), /* @__PURE__ */ h("p", { className: "dgc-stage-overlay-title" }, t("playerLoading")), /* @__PURE__ */ h("p", { className: "dgc-stage-overlay-copy" }, t("playerPreparing", { system: system.label }))) : null,
          phase === "error" ? /* @__PURE__ */ h("div", { className: "dgc-stage-overlay", role: "alert" }, /* @__PURE__ */ h("p", { className: "dgc-stage-overlay-title" }, t("playerErrorTitle")), /* @__PURE__ */ h("p", { className: "dgc-stage-overlay-copy" }, t("playerErrorBody", { message: error })), /* @__PURE__ */ h("div", { className: "dgc-stage-actions" }, /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn dgc-btn-primary", onClick: retryBoot, "data-dgc-action": "retry" }, /* @__PURE__ */ h(Icon, { name: "refresh", size: 14 }), " ", t("retry")), shouldResume ? /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-btn",
              onClick: () => {
                void startFreshAfterError();
              },
              "data-dgc-action": "fresh-after-error"
            },
            t("startFresh")
          ) : null, /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: () => {
            void leaveToLibrary();
          }, "data-dgc-action": "back" }, t("backToLibrary")))) : null
        ), /* @__PURE__ */ h("div", { className: "dgc-player-controls" }, /* @__PURE__ */ h("div", { className: "dgc-control-group" }, /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            onClick: togglePause,
            disabled: !ready,
            "data-dgc-action": "pause"
          },
          /* @__PURE__ */ h(Icon, { name: paused ? "play" : "pause", size: 14 }),
          paused ? t("resume") : t("pause")
        ), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            onClick: openSaves,
            disabled: !ready,
            "data-dgc-action": "open-saves"
          },
          /* @__PURE__ */ h(Icon, { name: "save", size: 14 }),
          t("savesButton")
        ), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            onClick: openReset,
            disabled: !ready,
            "data-dgc-action": "reset"
          },
          /* @__PURE__ */ h(Icon, { name: "refresh", size: 14 }),
          t("restart")
        ), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            onClick: () => {
              void toggleFullscreen();
            },
            disabled: !ready,
            "data-dgc-action": "fullscreen"
          },
          isFullscreen ? t("exitFullscreen") : t("fullscreen")
        ), /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "dgc-btn",
            onClick: toggleMute,
            disabled: !ready,
            "data-dgc-action": "mute"
          },
          /* @__PURE__ */ h(Icon, { name: "sound", size: 14 }),
          muted ? t("unmute") : t("mute")
        )), /* @__PURE__ */ h("span", { className: "dgc-focus-hint", "data-ready": canvasFocused ? "true" : "false" }, canvasFocused ? t("keyboardReady") : t("focusHint"))), autoSaveError ? /* @__PURE__ */ h("div", { className: "dgc-autosave-alert", role: "alert" }, /* @__PURE__ */ h("span", null, t("autoSaveFailed")), /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: openSaves, disabled: !ready }, t("savesButton"))) : null, /* @__PURE__ */ h("details", { className: "dgc-keys" }, /* @__PURE__ */ h("summary", null, t("keyboardHelp")), /* @__PURE__ */ h("div", { className: "dgc-keys-body" }, /* @__PURE__ */ h("ul", { className: "dgc-keys-list" }, controls.map((control, index) => /* @__PURE__ */ h("li", { key: index }, control.keys.map((key) => /* @__PURE__ */ h("kbd", { key }, key)), /* @__PURE__ */ h("span", { className: "dgc-keys-name" }, t(control.nameKey))))), /* @__PURE__ */ h("p", { className: "dgc-keys-note" }, t("autoSaveNote"))))),
        notice ? /* @__PURE__ */ h(Toast, { notice, onClose: () => setNotice(null), t }) : null,
        savesOpen ? /* @__PURE__ */ h("div", { className: "dgc-modal-layer" }, /* @__PURE__ */ h(
          "div",
          {
            ref: savesDialogRef,
            className: "dgc-dialog",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "dgc-saves-title",
            tabIndex: -1,
            "data-dgc-modal": "saves"
          },
          /* @__PURE__ */ h("div", { className: "dgc-dialog-head" }, /* @__PURE__ */ h("div", null, /* @__PURE__ */ h("h2", { id: "dgc-saves-title", className: "dgc-dialog-title" }, t("savesTitle")), /* @__PURE__ */ h("p", { className: "dgc-dialog-copy" }, t("savesHint"))), /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-icon-btn",
              "aria-label": t("close"),
              onClick: safeCloseSaves,
              disabled: savesBusy
            },
            /* @__PURE__ */ h(Icon, { name: "x", size: 16 })
          )),
          saveStatesLoading ? /* @__PURE__ */ h("div", { className: "dgc-slots-loading", role: "status" }, /* @__PURE__ */ h(Spinner, { small: true }), /* @__PURE__ */ h("span", null, t("savesLoading"))) : null,
          saveStatesError ? /* @__PURE__ */ h("div", { className: "dgc-alert", role: "alert" }, /* @__PURE__ */ h("div", { className: "dgc-alert-head" }, /* @__PURE__ */ h("span", null, t("savesError", { message: saveStatesError })), /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: () => {
            void loadSaveStates();
          } }, t("retry")))) : null,
          !saveStatesLoading && !saveStatesError && saveStates.length === 0 ? /* @__PURE__ */ h("p", { className: "dgc-dialog-copy dgc-saves-empty" }, t("savesEmpty")) : null,
          /* @__PURE__ */ h("div", { className: "dgc-slots" }, SAVE_SLOTS.map((slot) => {
            const state = stateBySlot.get(slot);
            const confirming = confirmDeleteSlot === slot;
            const slotWorking = slotBusy === slot || loadBusySlot === slot || deleteBusySlot === slot;
            return /* @__PURE__ */ h("section", { className: "dgc-slot", key: slot, "data-dgc-slot": slot }, /* @__PURE__ */ h("div", { className: "dgc-slot-thumb" }, state && state.thumbnail ? /* @__PURE__ */ h("img", { src: state.thumbnail, alt: "", draggable: false }) : /* @__PURE__ */ h("span", null, state ? t("saveStateNoThumb") : t("emptySlot"))), /* @__PURE__ */ h("div", { className: "dgc-slot-title" }, t("slot", { n: slot })), /* @__PURE__ */ h("p", { className: "dgc-slot-time" }, state ? t("slotSavedAt", { time: formatTimestamp(state.updatedAt) }) : t("emptySlot")), confirming ? /* @__PURE__ */ h("div", { className: "dgc-slot-confirm" }, /* @__PURE__ */ h("span", { className: "dgc-slot-confirm-label" }, t("deleteSlotQuestion")), /* @__PURE__ */ h("div", { className: "dgc-slot-confirm-actions" }, /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: "dgc-btn",
                onClick: () => {
                  setConfirmDeleteSlot(0);
                  focusSlotControlSoon(slot, "data-dgc-delete-slot");
                },
                disabled: deleteBusySlot !== 0,
                "data-dgc-cancel-delete-slot": slot
              },
              t("cancel")
            ), /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: "dgc-btn dgc-btn-danger",
                onClick: () => {
                  void deleteSlot(slot);
                },
                disabled: deleteBusySlot !== 0,
                "data-dgc-confirm-delete-slot": slot
              },
              deleteBusySlot === slot ? t("deleteBusy") : t("confirmDelete")
            ))) : /* @__PURE__ */ h("div", { className: "dgc-slot-actions" }, /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: "dgc-btn dgc-btn-primary",
                "aria-label": t("saveToSlotNamed", { n: slot, name: game.name }),
                onClick: () => {
                  void saveToSlot(slot);
                },
                disabled: savesBusy,
                "data-dgc-save-slot": slot
              },
              slotBusy === slot ? t("savingSlot") : t("saveToSlot")
            ), /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: "dgc-btn",
                "aria-label": t("readSlotNamed", { n: slot, name: game.name }),
                onClick: () => {
                  void loadSlot(slot);
                },
                disabled: !state || savesBusy,
                "data-dgc-load-slot": slot
              },
              loadBusySlot === slot ? t("readingSlot") : t("readSlot")
            ), state ? /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: "dgc-btn dgc-btn-icon dgc-btn-danger",
                "aria-label": t("deleteSlot", { n: slot }),
                title: t("deleteSlot", { n: slot }),
                onClick: () => setConfirmDeleteSlot(slot),
                disabled: savesBusy,
                "data-dgc-delete-slot": slot
              },
              /* @__PURE__ */ h(Icon, { name: "trash", size: 14 })
            ) : null));
          })),
          /* @__PURE__ */ h("div", { className: "dgc-dialog-actions" }, /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: safeCloseSaves, disabled: savesBusy }, t("close")))
        )) : null,
        resetOpen ? /* @__PURE__ */ h("div", { className: "dgc-modal-layer" }, /* @__PURE__ */ h(
          "div",
          {
            ref: resetDialogRef,
            className: "dgc-dialog dgc-dialog-small",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "dgc-reset-title",
            tabIndex: -1,
            "data-dgc-modal": "reset"
          },
          /* @__PURE__ */ h("div", { className: "dgc-dialog-head" }, /* @__PURE__ */ h("h2", { id: "dgc-reset-title", className: "dgc-dialog-title" }, t("resetTitle"))),
          /* @__PURE__ */ h("p", { className: "dgc-dialog-copy" }, t("resetBody")),
          /* @__PURE__ */ h("div", { className: "dgc-dialog-actions" }, /* @__PURE__ */ h("button", { type: "button", className: "dgc-btn", onClick: cancelReset, disabled: resetBusy }, t("cancel")), /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: "dgc-btn dgc-btn-danger",
              onClick: () => {
                void doReset();
              },
              disabled: resetBusy,
              "data-dgc-action": "confirm-reset"
            },
            resetBusy ? t("resetting") : t("confirmReset")
          ))
        )) : null
      );
    }
    function GameCenterPage(props) {
      const t = props.t;
      const [active, setActive] = useState(null);
      const [focusLibraryOnReturn, setFocusLibraryOnReturn] = useState(false);
      const sessionRef = useRef(0);
      function handlePlay(game, resume) {
        sessionRef.current += 1;
        setFocusLibraryOnReturn(false);
        setActive({ key: sessionRef.current, game, resume: Boolean(resume) });
        markGamePlayed(game.id).catch((error) => {
          console.warn("[dsh-game-center] Could not update the last-played time", error);
        });
      }
      if (active) {
        return /* @__PURE__ */ h(
          PlayerView,
          {
            key: active.key,
            game: active.game,
            resume: active.resume,
            t,
            onExit: () => {
              setFocusLibraryOnReturn(true);
              setActive(null);
            }
          }
        );
      }
      return /* @__PURE__ */ h(LibraryView, { t, onPlay: handlePlay, focusOnMount: focusLibraryOnReturn });
    }
    return {
      inject: ["slots", "locale"],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-game-center: locale dictionaries");
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register({
          name: "main",
          key: PANEL_ID,
          locale: NS
        }, GameCenterPage)), "dsh-game-center: main panel");
        ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
          name: "sidebar.panellist",
          id: PANEL_ID,
          order: 40,
          label: () => t("panel"),
          locale: NS
        }, ArcadePanelIcon)), "dsh-game-center: sidebar entry");
      }
    };
  }
  var CSS = `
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
`;
})();
