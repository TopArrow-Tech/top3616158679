// 纯本地计算：不调用任何网络接口、不读写任何用户隐私信息、不申请任何权限。
// 所有工具返回 { ok:true, rows:[{label,value}] } 或 { ok:false, error }
// 新增工具一律属于「计算 / 换算 / 编码转换」，与名称、服务类目（工具-计算器）、备案备注保持同类。

const TOOLS = [
  // ---------------- 网络与地址 ----------------
  {
    key: 'ip', group: 'net', badge: 'IP',
    name: '子网掩码 / CIDR 换算',
    desc: '网络 / 广播 / 可用主机 / 掩码 / 通配符一次给出',
    inputLabel: 'IP 地址 / CIDR',
    placeholder: '192.168.1.10/24',
    sample: '192.168.1.10/24',
    tip: '也可输入「192.168.1.10 255.255.255.0」，或只写 IP（默认按 /24）。/31、/32 按 RFC 3021 处理。',
    keywords: ['子网掩码', 'CIDR', 'IP', '网络地址', '广播地址', '通配符掩码', '网段'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'subnet', group: 'net', badge: '/26',
    name: '子网等分划分',
    desc: '把一个网段按新前缀拆成多个子网并列出范围',
    inputLabel: '网段 CIDR',
    placeholder: '192.168.1.0/24',
    sample: '192.168.1.0/24',
    tip: '第二行填新前缀，例如 26 或 /26；新前缀必须大于原前缀。子网数 = 2^(新前缀−原前缀)，最多列出前 16 个。',
    keywords: ['子网划分', 'VLSM', '网段拆分', '子网', 'CIDR'],
    extraLabel: '新前缀（如 26 或 /26）', extraPlaceholder: '26', extraDefault: '26', extraSample: '26'
  },
  {
    key: 'ipint', group: 'net', badge: 'INT',
    name: 'IPv4 与整数互转',
    desc: '点分十进制、十进制整数、十六进制、二进制互转',
    inputLabel: 'IP 或整数或 0x 十六进制',
    placeholder: '192.168.1.10 或 3232235786',
    sample: '3232235786',
    tip: '填点分 IP、0~4294967295 的十进制整数，或 0x 开头的十六进制，自动识别并给出四种表示与地址类型。',
    keywords: ['IP转整数', '整数转IP', 'IPv4', '十六进制', '二进制'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },

  {
    key: 'tcp', group: 'net', badge: 'TCP',
    name: 'TCP 三次握手 / 四次挥手',
    desc: '按你填的 ISN 算出每一步 SYN / FIN、seq、ack 与状态',
    inputLabel: '客户端初始序号 ISN x',
    placeholder: '如 1000 或 0x3E8',
    sample: '1000',
    tip: '填客户端 / 服务端初始序号（0~4294967295，支持 0x 十六进制）。3 次握手与 4 次挥手每一步的标志位、seq、ack、TCP 状态都按你填的值算出来，序号按 32 位回绕。UDP 无连接、没有握手，对比说明在结果里。',
    keywords: ['TCP', '三次握手', '四次挥手', 'seq', 'ack', 'SYN', 'FIN', 'UDP', 'TIME_WAIT', '网络协议'],
    extraLabel: '服务端初始序号 ISN y', extraPlaceholder: '如 5000 或 0x1388', extraDefault: '5000', extraSample: '5000'
  },

  // ---------------- 进制与数值 ----------------
  {
    key: 'base', group: 'num', badge: '02',
    name: '进制转换',
    desc: '2–36 任意进制互转，支持 0x / 0b / 0o 前缀',
    inputLabel: '要转换的数值',
    placeholder: '255 或 0xFF',
    sample: '255',
    tip: '第二行填原数值的进制（2–36，默认 10）。写 0x / 0b / 0o 前缀时会自动识别。范围 0 ~ 4294967295。',
    keywords: ['进制转换', '二进制', '八进制', '十六进制', '十进制', 'bin', 'hex'],
    extraLabel: '原数值的进制（2–36）', extraPlaceholder: '默认 10', extraDefault: '10', extraSample: '10'
  },
  {
    key: 'bit', group: 'num', badge: 'BIT',
    name: '位运算计算',
    desc: 'AND / OR / XOR / 移位 / 取反，给出十进制与 32 位二进制',
    inputLabel: '表达式',
    placeholder: '255 & 15',
    sample: '255 & 15',
    tip: '示例：255 & 15、0xFF ^ 0x0F、1 << 8、12 | 7、~0。支持 & | ^ << >> >>> 与取反 ~，移位量 0–31。',
    keywords: ['位运算', '与运算', '或运算', '异或', '移位', 'bitwise'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'bytes', group: 'num', badge: 'MB',
    name: '数据量单位换算',
    desc: 'B / KB / MB / GB 与 KiB / MiB / GiB、bit 互转',
    inputLabel: '数值 + 单位',
    placeholder: '1024 MB',
    sample: '1024 MB',
    tip: '示例：1024 MB、1.5 GiB、1048576（纯数字按字节）。十进制单位按 1000 进位，二进制单位按 1024 进位。',
    keywords: ['字节换算', 'MB', 'GB', 'KiB', '文件大小', '流量换算'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'color', group: 'num', badge: 'RGB',
    name: '颜色值换算',
    desc: 'HEX / RGB / HSL 互转，实时颜色预览、互补色与灰度值',
    inputLabel: '颜色值',
    placeholder: '#FF8800 或 rgb(255,136,0)',
    sample: '#FF8800',
    tip: '支持 #RGB、#RRGGBB、0xRRGGBB、rgb(r,g,b)、hsl(h,s%,l%) 与「255,136,0」。输入框下方的色块会随输入实时显示该颜色与互补色；灰度为近似感知亮度，仅作参考。',
    keywords: ['颜色转换', '色值', 'HEX', 'RGB', 'HSL', '前端'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },

  // ---------------- 文本与编码 ----------------
  {
    key: 'enc', group: 'text', badge: 'Aa',
    name: '字符编码查看',
    desc: 'UTF-8 字节、Unicode 码点、URL / Base64 / 转义一次看全',
    inputLabel: '任意字符串',
    placeholder: '你好 abc',
    sample: '你好 abc',
    tip: 'UTF-8 字节以十六进制显示，中文通常占 3 个字节；同时给出码点、URL 编码、Base64 与 Unicode 转义。',
    keywords: ['字符编码', 'UTF-8', 'Unicode', '码点', '字节', 'URL编码'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'b64', group: 'text', badge: 'B64',
    name: 'Base64 编码 / 解码',
    desc: 'UTF-8 安全的编解码，支持 URL 安全变体',
    inputLabel: '要编码的文本，或要解码的 Base64',
    placeholder: '你好 abc',
    sample: '你好 abc',
    tip: '第二行填 e（编码，默认）、d（解码）或 u（URL 安全编码）。解码按 UTF-8 还原；中文不会被截断成乱码。',
    keywords: ['Base64', '编码', '解码', 'base64url'],
    extraLabel: '模式 e / d / u', extraPlaceholder: '默认 e', extraDefault: 'e', extraSample: 'e'
  },
  {
    key: 'url', group: 'text', badge: '%20',
    name: 'URL 编码 / 解码',
    desc: 'encodeURIComponent 与 decodeURIComponent 结果',
    inputLabel: '文本或带 %XX 的编码串',
    placeholder: 'a=1&name=张三',
    sample: 'a=1&name=张三',
    tip: '同时给出两种编码与解码结果。注意 encodeURIComponent 把空格编成 %20，表单里的 + 也代表空格，两者不要混用。',
    keywords: ['URL编码', 'URL解码', '百分号编码', 'encodeURIComponent'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'unicode', group: 'text', badge: 'U+',
    name: 'Unicode 转义互转',
    desc: '\\uXXXX、\\u{XXXXX}、HTML 数字实体互转',
    inputLabel: '文本，或带 \\u / &# 的转义串',
    placeholder: '你好 或 \\u4F60\\u597D',
    sample: '你好',
    tip: '输入普通文本 → 给出 \\uXXXX、\\u{XXXXX}、&#x…; 与 &#…;；输入带 \\u 或 &# 的串 → 自动解码为文本并列出码点。',
    keywords: ['Unicode', '转义', '码点', 'HTML实体', '\\u'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'html', group: 'text', badge: 'ENT',
    name: 'HTML 实体转义',
    desc: '转义与反转义，支持常用命名实体和数字实体',
    inputLabel: '任意文本',
    placeholder: '<div title="a&b">',
    sample: '<div title="a&b">',
    tip: '处理 &、<、>、"、单引号与常用命名/数字实体。只做字符串替换，不解析或执行任何 HTML。',
    keywords: ['HTML实体', '转义', '反转义', 'escape'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'json', group: 'text', badge: '{}',
    name: 'JSON 格式化 / 压缩',
    desc: '缩进排版、压缩、转义与体积统计',
    inputLabel: 'JSON 文本',
    placeholder: '{"a":1,"b":[2,3]}',
    sample: '{"name":"demo","items":[1,2,3],"ok":true}',
    tip: '输入合法 JSON，给出缩进 2 的排版、压缩结果、字符数、UTF-8 字节数与可作字符串字面量的写法；JSON 不合法会明确报错。',
    keywords: ['JSON', '格式化', '压缩', '转义', '开发'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'textstat', group: 'text', badge: 'TXT',
    name: '文本统计',
    desc: '字符数、字节数、行数、词数、中英文与最长行',
    inputLabel: '任意文本',
    placeholder: '粘贴一段文本',
    sample: 'Hello 世界\n第二行 123',
    tip: '字符数按 Unicode 码点计（emoji 记 1 个），另给 UTF-16 长度与 UTF-8 字节数；英文单词按空白分隔估算。',
    keywords: ['字数统计', '字符数', '文本统计', '字节数'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'case', group: 'text', badge: 'aA',
    name: '命名格式转换',
    desc: 'snake_case / camelCase / PascalCase / kebab-case',
    inputLabel: '任意词组或标识符',
    placeholder: 'helloWorld 或 user name',
    sample: 'userLoginCount',
    tip: '自动拆分驼峰、下划线、空格与标点，输出 8 种常见命名风格。中文按整段保留，不做语义拆分。',
    keywords: ['命名转换', '驼峰', '下划线', 'snake_case', 'camelCase'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },

  // ---------------- 哈希与校验 ----------------
  {
    key: 'hash', group: 'hash', badge: '#',
    name: '字符串哈希计算',
    desc: 'MD5 / SHA-1 / CRC32 / FNV-1a / DJB2 校验值',
    inputLabel: '要计算的字符串',
    placeholder: 'hello world',
    sample: 'hello world',
    tip: 'MD5、SHA-1 与 CRC32 常用于文件/文本一致性校验，请勿用于密码存储；FNV-1a、DJB2 为 32 位非加密哈希。',
    keywords: ['MD5', 'SHA1', 'CRC32', '哈希', '校验', '摘要'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'jwt', group: 'hash', badge: 'JWT',
    name: 'JWT 内容查看',
    desc: '本机解开 header 与 payload，不校验签名',
    inputLabel: 'JWT 字符串',
    placeholder: 'xxxxx.yyyyy.zzzzz',
    sample: 'eyJhbGciOiJIUzI1NiJ9.eyJuYW1lIjoiZGVtbyIsImV4cCI6MTczMTgwMTYwMH0.sig',
    tip: '只在本机做 Base64URL 解码与排版，不校验签名、不联网、不判断 Token 是否有效；存在 exp / iat 时附带本机时区时间。',
    keywords: ['JWT', 'Token', 'Base64URL', '解码'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'uuid', group: 'hash', badge: 'UID',
    name: '随机串 / UUID 生成',
    desc: 'UUID v4 与指定长度随机串，仅用于测试示例',
    inputLabel: '随机串长度（4–128）',
    placeholder: '32',
    sample: '32',
    tip: '第二行填字符集：hex（默认，0-9a-f）、alnum（字母数字）、num（纯数字）。结果由本机随机数生成，不适用于密码、令牌等安全场景。',
    keywords: ['UUID', '随机字符串', '随机码', '测试数据'],
    extraLabel: '字符集 hex / alnum / num', extraPlaceholder: '默认 hex', extraDefault: 'hex', extraSample: 'hex'
  },

  // ---------------- 时间与正则 ----------------
  {
    key: 'ts', group: 'time', badge: 'TS',
    name: 'Unix 时间戳转换',
    desc: '时间戳与日期时间互转，含 UTC 与当年第几天',
    inputLabel: '时间戳或日期',
    placeholder: '1731801600',
    sample: '1731801600',
    tip: '纯数字按时间戳处理（10 位秒 / 13 位毫秒自动识别）；输入 2026-11-17 09:00:00 则反向转换为时间戳。按本机时区显示。',
    keywords: ['时间戳', 'Unix', 'UTC', '日期转换', 'timestamp'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'duration', group: 'time', badge: 'DUR',
    name: '时长换算',
    desc: '1h30m / 90m / 01:30:00 与秒、分、时、天互转',
    inputLabel: '时长',
    placeholder: '1h30m',
    sample: '1h30m',
    tip: '支持 w / d / h / m / s / ms 组合、h:mm:ss 与 mm:ss；纯数字按「秒」处理。',
    keywords: ['时长换算', '秒', '分钟', '小时', '耗时'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'datecalc', group: 'time', badge: 'D+',
    name: '日期差 / 日期加减',
    desc: '两个日期相差天数，或某日期加减 N 天',
    inputLabel: '日期表达式（运算符两侧留空格）',
    placeholder: '2026-11-18 - 2026-01-01',
    sample: '2026-01-01 + 100',
    tip: '格式：2026-11-18 - 2026-01-01（求相差天数）或 2026-01-01 + 100（求加减后日期）。减号、加号两侧务必留空格，以便与日期里的连字符区分。',
    keywords: ['日期差', '天数计算', '日期加减', '倒计时'],
    extraLabel: '', extraPlaceholder: '', extraDefault: '', extraSample: ''
  },
  {
    key: 'regex', group: 'time', badge: '.*',
    name: '正则表达式测试',
    desc: '在本机测试表达式匹配结果与捕获分组',
    inputLabel: '待匹配的文本',
    placeholder: 'abc 123 def 456',
    sample: 'abc 123 def 456',
    tip: '默认使用 g + i 标志（全局、忽略大小写）。第二行直接写表达式本身，不需要两侧斜杠；支持捕获分组展示，最多列出前 20 条匹配。',
    keywords: ['正则', '正则表达式', '匹配', 'regex', '捕获分组'],
    extraLabel: '正则表达式', extraPlaceholder: '\\d+', extraDefault: '\\d+', extraSample: '\\d+'
  }
]

function ok (rows) { return { ok: true, rows: rows } }
function fail (error) { return { ok: false, error: error } }
function row (label, value) { return { label: label, value: String(value) } }

// ---------- 公共小工具 ----------

// 部分小程序基础库 / 预览器的 JS 引擎没有 ES2017 的 String.prototype.padStart：
// 一旦调用就直接抛异常，而页面没捕获时表现为「输入了、点了计算，却什么都没出现」。
// 统一改用本机函数，不修改内置对象，也不依赖任何转译。
function padLeft (s, len, fill) {
  let out = String(s)
  const ch = fill === undefined ? '0' : String(fill)
  while (out.length < len) out = ch + out
  return out
}
function pad2 (n) { return n < 10 ? '0' + n : String(n) }
function fmtNum (n, digits) {
  const d = digits === undefined ? 2 : digits
  if (!isFinite(n)) return '—'
  return Number(n).toFixed(d)
}
function hexByte (b) {
  const s = (b & 255).toString(16)
  return s.length === 1 ? '0' + s : s
}
function bytesToHex (bytes, sep) {
  const list = []
  for (let i = 0; i < bytes.length; i++) list.push(hexByte(bytes[i]))
  return list.join(sep === undefined ? ' ' : sep)
}
function utf8Bytes (str) {
  const chars = Array.from(str)
  const out = []
  for (let i = 0; i < chars.length; i++) {
    const cp = chars[i].codePointAt(0)
    if (cp <= 0x7f) out.push(cp)
    else if (cp <= 0x7ff) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f))
    else if (cp <= 0xffff) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
  }
  return out
}
function utf8Decode (bytes) {
  let out = ''
  let i = 0
  while (i < bytes.length) {
    const b = bytes[i]
    let cp = 0
    let n = 0
    if (b < 0x80) { cp = b; n = 1 }
    else if (b >= 0xc0 && b < 0xe0) { cp = b & 0x1f; n = 2 }
    else if (b >= 0xe0 && b < 0xf0) { cp = b & 0x0f; n = 3 }
    else if (b >= 0xf0 && b < 0xf8) { cp = b & 0x07; n = 4 }
    else return null
    if (i + n > bytes.length) return null
    for (let j = 1; j < n; j++) {
      const c = bytes[i + j]
      if ((c & 0xc0) !== 0x80) return null
      cp = (cp << 6) | (c & 0x3f)
    }
    if (cp > 0x10ffff) return null
    if (typeof String.fromCodePoint === 'function') out += String.fromCodePoint(cp)
    else if (cp <= 0xffff) out += String.fromCharCode(cp)
    else {
      const v = cp - 0x10000
      out += String.fromCharCode(0xd800 + (v >> 10), 0xdc00 + (v & 0x3ff))
    }
    i += n
  }
  return out
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
function b64Encode (str, urlSafe) {
  const bytes = utf8Bytes(str)
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0
    const n = (a << 16) | (b << 8) | c
    out += B64_CHARS[(n >>> 18) & 63] + B64_CHARS[(n >>> 12) & 63]
    out += i + 1 < bytes.length ? B64_CHARS[(n >>> 6) & 63] : '='
    out += i + 2 < bytes.length ? B64_CHARS[n & 63] : '='
  }
  if (urlSafe) return out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return out
}
function b64DecodeBytes (s) {
  let t = String(s).trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '')
  while (t.length % 4 !== 0) t += '='
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(t)) return null
  const bytes = []
  for (let i = 0; i < t.length; i += 4) {
    const a = B64_CHARS.indexOf(t[i])
    const b = B64_CHARS.indexOf(t[i + 1])
    const c = B64_CHARS.indexOf(t[i + 2])
    const d = B64_CHARS.indexOf(t[i + 3])
    if (a < 0 || b < 0) return null
    const n = (a << 18) | (b << 12) | ((c < 0 ? 0 : c) << 6) | (d < 0 ? 0 : d)
    bytes.push((n >>> 16) & 255)
    if (t[i + 2] !== '=') bytes.push((n >>> 8) & 255)
    if (t[i + 3] !== '=') bytes.push(n & 255)
  }
  return bytes
}

function rotl (x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0 }

function fmtLocal (d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
    ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
}
function weekOf (d) {
  return ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()]
}
function dayOfYear (d) {
  const start = new Date(d.getFullYear(), 0, 1)
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.floor((today.getTime() - start.getTime()) / 86400000) + 1
}

// ---------- 网络与地址 ----------

function ipToInt (ip) {
  const parts = String(ip).split('.')
  if (parts.length !== 4) return null
  let n = 0
  for (let i = 0; i < 4; i++) {
    if (!/^\d+$/.test(parts[i])) return null
    const v = Number(parts[i])
    if (v < 0 || v > 255) return null
    n = (n * 256 + v) >>> 0
  }
  return n >>> 0
}
function intToIp (n) {
  n = n >>> 0
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
}
function ipClassify (n) {
  const u = n >>> 0
  const a = (u >>> 24) & 255
  const b = (u >>> 16) & 255
  if (a === 10) return '私有地址（10.0.0.0/8）'
  if (a === 172 && b >= 16 && b <= 31) return '私有地址（172.16.0.0/12）'
  if (a === 192 && b === 168) return '私有地址（192.168.0.0/16）'
  if (a === 127) return '环回地址'
  if (a === 169 && b === 254) return '链路本地地址'
  if (a >= 224 && a <= 239) return '组播地址'
  if (a >= 240) return '保留地址'
  return '公网地址'
}
function parseCidr (raw) {
  const m = String(raw || '').trim().match(/^(.+?)\/(\d{1,2})$/)
  if (!m) return null
  const ip = ipToInt(m[1].trim())
  const prefix = Number(m[2])
  if (ip === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null
  return { ip: ip, prefix: prefix, text: m[1].trim() }
}

function runIp (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入 IP 地址，例如 192.168.1.10/24')

  let ipText = ''
  let prefix = null
  const slash = s.split('/')
  if (slash.length === 2) {
    ipText = slash[0].trim()
    prefix = Number(slash[1].trim())
  } else if (slash.length > 2) {
    return fail('格式不正确，示例 192.168.1.10/24')
  } else {
    const sp = s.split(/\s+/)
    ipText = sp[0]
    if (sp[1]) {
      const m = ipToInt(sp[1])
      if (m === null) return fail('子网掩码格式不正确，应为四段数字')
      let bits = 0
      let x = m >>> 0
      while ((x & 0x80000000) !== 0 && bits < 32) {
        bits++
        x = (x << 1) >>> 0
      }
      const expect = bits === 0 ? 0 : ((0xffffffff << (32 - bits)) >>> 0)
      if ((m >>> 0) !== expect) return fail('子网掩码不是连续的 1，请检查输入')
      prefix = bits
    } else {
      prefix = 24
    }
  }

  const ip = ipToInt(ipText)
  if (ip === null) return fail('IP 地址格式不正确，应为四段 0-255 的数字')
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return fail('前缀长度应为 0-32 的整数')

  const mask = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0)
  const network = (ip & mask) >>> 0
  const wildcard = (~mask) >>> 0
  const broadcast = (network | wildcard) >>> 0
  const total = Math.pow(2, 32 - prefix)
  const usable = prefix >= 31 ? total : total - 2
  const first = prefix >= 31 ? intToIp(network) : intToIp((network + 1) >>> 0)
  const last = prefix >= 31 ? intToIp(broadcast) : intToIp((broadcast - 1) >>> 0)
  const maskBits = padLeft(mask.toString(2), 32, '0').replace(/(\d{8})(?=\d)/g, '$1.')

  return ok([
    row('输入的 IP', ipText),
    row('CIDR 前缀', '/' + prefix),
    row('子网掩码', intToIp(mask)),
    row('掩码二进制', maskBits),
    row('网络地址', intToIp(network)),
    row('广播地址', intToIp(broadcast)),
    row('通配符掩码', intToIp(wildcard)),
    row('地址总数', total),
    row('可用主机数', usable + '（/31、/32 按 RFC 3021 处理）'),
    row('可用地址范围', first + ' ~ ' + last),
    row('主机位数量', 32 - prefix),
    row('IP 十进制整数', String(ip)),
    row('IP 十六进制', '0x' + padLeft(ip.toString(16).toUpperCase(), 8, '0')),
    row('IP 二进制', padLeft(ip.toString(2), 32, '0').replace(/(\d{8})(?=\d)/g, '$1.')),
    row('地址类型', ipClassify(ip))
  ])
}

function runSubnet (raw, extra) {
  const c = parseCidr(raw)
  if (!c) return fail('请输入网段 CIDR，例如 192.168.1.0/24')
  const t = String(extra || '').trim().replace(/^\//, '')
  if (!/^\d+$/.test(t)) return fail('新前缀应为数字，例如 26 或 /26')
  const np = Number(t)
  if (np <= c.prefix) return fail('新前缀需大于原前缀 /' + c.prefix)
  if (np > 32) return fail('新前缀不能超过 32')
  const bits = np - c.prefix
  if (bits > 16) return fail('一次最多划分 65536 个子网（新前缀与原前缀相差不超过 16）')

  const count = Math.pow(2, bits)
  const size = Math.pow(2, 32 - np)
  const mask = np === 0 ? 0 : ((0xffffffff << (32 - np)) >>> 0)
  const start = (c.ip & mask) >>> 0
  const rows = [
    row('原网段', c.text + '/' + c.prefix),
    row('新前缀', '/' + np),
    row('子网数量', count),
    row('每个子网地址数', size),
    row('每个子网可用主机数', np >= 31 ? size : size - 2),
    row('新子网掩码', intToIp(mask))
  ]
  const show = Math.min(count, 16)
  for (let i = 0; i < show; i++) {
    const net = (start + i * size) >>> 0
    const bc = (net + size - 1) >>> 0
    rows.push(row('子网 ' + (i + 1), intToIp(net) + '/' + np + '   ' + intToIp(net) + ' ~ ' + intToIp(bc)))
  }
  if (count > show) rows.push(row('提示', '仅列出前 16 个子网，共 ' + count + ' 个'))
  return ok(rows)
}

function runIpInt (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入 IP、十进制整数或 0x 十六进制数')
  let n = null
  let mode = ''
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(s)) {
    n = ipToInt(s)
    mode = '点分十进制 IP'
  } else if (/^0x[0-9a-fA-F]+$/i.test(s)) {
    n = parseInt(s.slice(2), 16)
    mode = '十六进制'
  } else if (/^\d+$/.test(s)) {
    n = Number(s)
    mode = '十进制整数'
  }
  if (mode === '') return fail('无法识别输入，示例：192.168.1.10、3232235786、0xC0A8010A')
  if (n === null || !isFinite(n) || n < 0 || n > 0xffffffff) return fail('数值需在 0 ~ 4294967295 之间')
  const u = n >>> 0
  return ok([
    row('输入形式', mode),
    row('点分十进制 IP', intToIp(u)),
    row('十进制整数', String(u)),
    row('十六进制', '0x' + padLeft(u.toString(16).toUpperCase(), 8, '0')),
    row('二进制', padLeft(u.toString(2), 32, '0').replace(/(\d{8})(?=\d)/g, '$1.')),
    row('地址类型', ipClassify(u))
  ])
}

// ---------- 进制与数值 ----------

function runBase (raw, extra) {
  let s = String(raw || '').trim().replace(/[\s_]/g, '')
  if (!s) return fail('请输入要转换的数值')
  const extraText = String(extra || '').trim()
  let from = Number(extraText || '10')
  if (/^0x/i.test(s)) { s = s.slice(2); if (!extraText) from = 16 }
  else if (/^0b/i.test(s)) { s = s.slice(2); if (!extraText) from = 2 }
  else if (/^0o/i.test(s)) { s = s.slice(2); if (!extraText) from = 8 }
  if (!Number.isInteger(from) || from < 2 || from > 36) return fail('原数值的进制只能是 2–36 的整数')

  const allowed = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, from)
  const low = s.toLowerCase()
  for (let i = 0; i < low.length; i++) {
    if (allowed.indexOf(low.charAt(i)) < 0) return fail('数值含有 ' + from + ' 进制不允许的字符：' + s.charAt(i))
  }
  const n = parseInt(low, from)
  if (!isFinite(n) || isNaN(n)) return fail('数值无法解析')
  if (n < 0 || n > 0xffffffff) return fail('数值超出范围，本工具支持 0 ~ 4294967295')

  const u = n >>> 0
  const bin = u.toString(2)
  const padded = padLeft(bin, 32, '0').replace(/(\d{4})(?=\d)/g, '$1 ')
  return ok([
    row('原数值（' + from + ' 进制）', s.toUpperCase()),
    row('二进制 BIN', bin),
    row('八进制 OCT', u.toString(8)),
    row('十进制 DEC', String(u)),
    row('十六进制 HEX', u.toString(16).toUpperCase()),
    row('32 位补零分组', padded),
    row('36 进制表示', u.toString(36).toUpperCase())
  ])
}

function parseTerm (t) {
  let s = String(t).trim().replace(/_/g, '')
  let sign = 1
  if (s.charAt(0) === '-') { sign = -1; s = s.slice(1) }
  let base = 10
  let body = s
  if (/^0x/i.test(s)) { base = 16; body = s.slice(2) }
  else if (/^0b/i.test(s)) { base = 2; body = s.slice(2) }
  else if (/^0o/i.test(s)) { base = 8; body = s.slice(2) }
  const allowed = '0123456789abcdef'.slice(0, base)
  const low = body.toLowerCase()
  for (let i = 0; i < low.length; i++) {
    if (allowed.indexOf(low.charAt(i)) < 0) return null
  }
  const n = parseInt(low, base)
  if (!isFinite(n) || n > 0xffffffff) return null
  return sign * n
}
function bitResult (expr, n) {
  const u = n >>> 0
  return ok([
    row('表达式', expr),
    row('十进制（无符号 32 位）', String(u)),
    row('十进制（有符号 32 位）', String(u | 0)),
    row('十六进制', '0x' + padLeft(u.toString(16).toUpperCase(), 8, '0')),
    row('二进制（32 位）', padLeft(u.toString(2), 32, '0').replace(/(\d{8})(?=\d)/g, '$1 '))
  ])
}
function runBit (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入位运算表达式，例如 255 & 15')
  const un = s.match(/^~\s*(.+)$/)
  if (un) {
    const a = parseTerm(un[1])
    if (a === null) return fail('取反的操作数只能是 0-4294967295 的整数')
    return bitResult(s, (~a) >>> 0)
  }
  const m = s.match(/^(.+?)\s*(<<|>>>|>>|\^|\||&)\s*(.+)$/)
  if (!m) return fail('表达式格式示例：255 & 15、0xFF ^ 0x0F、1 << 8、12 | 7、~0')
  const a = parseTerm(m[1])
  const b = parseTerm(m[3])
  if (a === null || b === null) return fail('操作数只能是 0-4294967295 的整数，可写 0x / 0b 前缀')
  const op = m[2]
  if ((op === '<<' || op === '>>' || op === '>>>') && (b < 0 || b > 31)) return fail('移位量应为 0-31')
  let r = 0
  if (op === '&') r = a & b
  else if (op === '|') r = a | b
  else if (op === '^') r = a ^ b
  else if (op === '<<') r = a << b
  else if (op === '>>') r = a >> b
  else r = a >>> b
  return bitResult(s, r >>> 0)
}

function runBytes (raw) {
  const s = String(raw || '').trim().replace(/,/g, '')
  if (!s) return fail('请输入数值与单位，例如 1024 MB')
  const m = s.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]*)$/)
  if (!m) return fail('格式示例：1024 MB、1.5 GiB、1048576')
  const num = Number(m[1])
  const u = (m[2] || 'b').toLowerCase()
  const map = {
    b: 1, byte: 1, bytes: 1,
    kb: 1e3, mb: 1e6, gb: 1e9, tb: 1e12, pb: 1e15,
    kib: 1024, mib: 1048576, gib: 1073741824, tib: 1099511627776, pib: 1125899906842624,
    bit: 0.125, kbit: 125, mbit: 125000
  }
  if (!Object.prototype.hasOwnProperty.call(map, u)) return fail('不支持的单位，可用 B / KB / MB / GB / TB / KiB / MiB / GiB / bit')
  const bytes = num * map[u]
  if (!isFinite(bytes) || bytes < 0) return fail('数值超出可计算范围')
  return ok([
    row('输入', s),
    row('字节数 B', fmtNum(bytes, 0)),
    row('比特数 bit', fmtNum(bytes * 8, 0)),
    row('KB / MB / GB', fmtNum(bytes / 1e3, 3) + '  /  ' + fmtNum(bytes / 1e6, 3) + '  /  ' + fmtNum(bytes / 1e9, 4)),
    row('KiB / MiB / GiB', fmtNum(bytes / 1024, 3) + '  /  ' + fmtNum(bytes / 1048576, 3) + '  /  ' + fmtNum(bytes / 1073741824, 4)),
    row('TB / PB', fmtNum(bytes / 1e12, 6) + '  /  ' + fmtNum(bytes / 1e15, 8)),
    row('以 100 Mbps 传输约', fmtNum(bytes * 8 / 1e8, 3) + ' 秒（仅作量级参考）'),
    row('提示', '十进制单位按 1000 进位，二进制单位按 1024 进位；纯数字按字节处理')
  ])
}

function hexRgb (h) {
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
function checkRgb (a) {
  for (let i = 0; i < 3; i++) if (!isFinite(a[i]) || a[i] < 0 || a[i] > 255) return null
  return [Math.round(a[0]), Math.round(a[1]), Math.round(a[2])]
}
function rgbToHsl (r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  let s = 0
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h /= 6
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}
function hslToRgb (h, s, l) {
  h = ((h % 360) + 360) % 360 / 360
  s = Math.min(100, Math.max(0, s)) / 100
  l = Math.min(100, Math.max(0, l)) / 100
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  function hue2rgb (t) {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return checkRgb([hue2rgb(h + 1 / 3) * 255, hue2rgb(h) * 255, hue2rgb(h - 1 / 3) * 255])
}
function parseColor (raw) {
  const s = String(raw || '').trim()
  let m = s.match(/^#?([0-9a-fA-F]{6})$/)
  if (m) return hexRgb(m[1])
  m = s.match(/^#?([0-9a-fA-F]{3})$/)
  if (m) {
    const h = m[1]
    return hexRgb(h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2))
  }
  m = s.match(/^0x([0-9a-fA-F]{6})$/i)
  if (m) return hexRgb(m[1])
  m = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i)
  if (m) return checkRgb([Number(m[1]), Number(m[2]), Number(m[3])])
  m = s.match(/^hsla?\(\s*(\d{1,3}(?:\.\d+)?)\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*(?:,\s*[\d.]+\s*)?\)$/i)
  if (m) {
    // 饱和度 / 亮度超过 100% 属于无效色值，不能静默截断成白色
    if (Number(m[2]) > 100 || Number(m[3]) > 100) return null
    return hslToRgb(Number(m[1]), Number(m[2]), Number(m[3]))
  }
  m = s.match(/^(\d{1,3})\s*[,，\s]\s*(\d{1,3})\s*[,，\s]\s*(\d{1,3})$/)
  if (m) return checkRgb([Number(m[1]), Number(m[2]), Number(m[3])])
  return null
}
function rgbToHex (a) {
  return '#' + hexByte(a[0]).toUpperCase() + hexByte(a[1]).toUpperCase() + hexByte(a[2]).toUpperCase()
}
function runColor (raw) {
  const rgb = parseColor(raw)
  if (rgb === null) return fail('颜色值无法识别，示例：#FF8800、rgb(255,136,0)、hsl(30,100%,50%)、255,136,0')
  const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2])
  const complement = [255 - rgb[0], 255 - rgb[1], 255 - rgb[2]]
  const gray = Math.round(0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2])
  return ok([
    row('HEX', rgbToHex(rgb)),
    row('RGB', 'rgb(' + rgb.join(', ') + ')'),
    row('HSL', 'hsl(' + hsl[0] + ', ' + hsl[1] + '%, ' + hsl[2] + '%)'),
    row('R / G / B 十进制', rgb.join('  /  ')),
    row('R / G / B 十六进制', hexByte(rgb[0]).toUpperCase() + ' ' + hexByte(rgb[1]).toUpperCase() + ' ' + hexByte(rgb[2]).toUpperCase()),
    row('互补色 HEX', rgbToHex(complement)),
    row('近似灰度值', gray + '（0 黑 ~ 255 白，按感知亮度加权）'),
    row('CSS 写法', 'background: ' + rgbToHex(rgb) + ';')
  ])
}

// 颜色预览：给页面层用的结构化色值。只输出规范的 #RRGGBB，
// 不把用户原始输入拼进 WXSS，避免样式注入；亮度决定叠加文字用黑还是白。
function colorInfo (raw) {
  const rgb = parseColor(raw)
  if (rgb === null) return null
  const comp = [255 - rgb[0], 255 - rgb[1], 255 - rgb[2]]
  const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255
  const compLum = (0.299 * comp[0] + 0.587 * comp[1] + 0.114 * comp[2]) / 255
  return {
    hex: rgbToHex(rgb),
    rgb: 'rgb(' + rgb.join(', ') + ')',
    complement: rgbToHex(comp),
    complementRgb: 'rgb(' + comp.join(', ') + ')',
    text: lum >= 0.58 ? '#0a1b24' : '#ffffff',
    complementText: compLum >= 0.58 ? '#0a1b24' : '#ffffff'
  }
}

// ---------- 文本与编码 ----------

function htmlEscape (s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}
function htmlUnescape (s) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, function (all, body) {
    if (body.charAt(0) === '#') {
      const hex = body.charAt(1).toLowerCase() === 'x'
      const v = parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10)
      if (!isFinite(v) || v < 0 || v > 0x10ffff) return all
      return String.fromCodePoint(v)
    }
    return Object.prototype.hasOwnProperty.call(named, body) ? named[body] : all
  })
}

function runEnc (raw) {
  const s = String(raw || '')
  if (!s) return fail('请输入要查看的字符串')
  const bytes = utf8Bytes(s)
  const chars = Array.from(s)
  const points = chars.map(function (ch) {
    return 'U+' + padLeft(ch.codePointAt(0).toString(16).toUpperCase(), 4, '0')
  })
  const escapes = chars.map(function (ch) {
    const cp = ch.codePointAt(0)
    return cp > 0xffff ? '\\u{' + cp.toString(16).toUpperCase() + '}' : '\\u' + padLeft(cp.toString(16).toUpperCase(), 4, '0')
  })
  let urlEncoded = ''
  try { urlEncoded = encodeURIComponent(s) } catch (e) { urlEncoded = '（该字符串无法进行 URL 编码）' }
  return ok([
    row('字符数（码点）', chars.length),
    row('UTF-16 长度', s.length),
    row('UTF-8 字节数', bytes.length),
    row('UTF-8 十六进制', bytesToHex(bytes)),
    row('UTF-8 字节十进制', bytes.join(' ')),
    row('Unicode 码点', points.join('  ')),
    row('URL 编码', urlEncoded),
    row('Base64', b64Encode(s, false)),
    row('Unicode 转义', escapes.join(''))
  ])
}

function runB64 (raw, mode) {
  const s = String(raw || '')
  if (!s) return fail('请输入要编码的文本或要解码的 Base64 串')
  const m = String(mode || 'e').trim().toLowerCase()
  if (m === 'd' || m === 'decode' || m === '解码') {
    const bytes = b64DecodeBytes(s)
    if (bytes === null) return fail('Base64 格式不正确，请检查字符与填充')
    const text = utf8Decode(bytes)
    const shown = bytes.slice(0, 64)
    return ok([
      row('解码结果（UTF-8）', text === null ? '（解码字节不是合法 UTF-8 文本，请查看十六进制）' : text),
      row('解码字节数', bytes.length),
      row('字节十六进制', bytesToHex(shown) + (bytes.length > 64 ? ' …（仅前 64 字节）' : '')),
      row('原输入长度', s.length),
      row('提示', '解码在本机完成；Base64URL 的 - 与 _ 会自动还原为 + 与 /')
    ])
  }
  if (m !== 'e' && m !== 'encode' && m !== '编码' && m !== 'u' && m !== 'url') {
    return fail('模式只能是 e（编码）、d（解码）或 u（URL 安全编码）')
  }
  return ok([
    row('Base64 编码', b64Encode(s, false)),
    row('URL 安全变体', b64Encode(s, true)),
    row('输入字符数', Array.from(s).length),
    row('UTF-8 字节数', utf8Bytes(s).length),
    row('提示', '按 UTF-8 字节编码，中文不会出现乱码；URL 安全变体把 + / 换成 - _ 并去掉尾部 =')
  ])
}

function runUrl (raw) {
  const s = String(raw || '')
  if (!s) return fail('请输入文本或带 %XX 的编码串')
  let enc = ''
  let encAll = ''
  let dec = ''
  try { enc = encodeURIComponent(s) } catch (e) { enc = '（无法编码）' }
  try { encAll = encodeURI(s) } catch (e) { encAll = '（无法编码）' }
  try { dec = decodeURIComponent(s.replace(/\+/g, ' ')) } catch (e) { dec = '（无法解码：含非法百分号编码）' }
  return ok([
    row('输入', s),
    row('URL 编码（encodeURIComponent）', enc),
    row('URL 编码（encodeURI）', encAll),
    row('URL 解码', dec),
    row('提示', 'encodeURIComponent 把空格编成 %20；表单编码里的 + 也代表空格，两者不要混用')
  ])
}

function runUnicode (raw) {
  const s = String(raw || '')
  if (!s) return fail('请输入文本，或带 \\u / &# 的转义串')
  const hasEsc = /\\u\{?[0-9a-fA-F]{1,6}\}?/i.test(s) || /&#x?[0-9a-fA-F]+;/i.test(s)
  if (hasEsc) {
    const decoded = s.replace(/\\u\{([0-9a-fA-F]{1,6})\}|\\u([0-9a-fA-F]{4})|&#x([0-9a-fA-F]{1,6});|&#(\d+);/gi,
      function (all, a, b, c, d) {
        const hex = !!(a || b || c)
        const v = parseInt(a || b || c || d, hex ? 16 : 10)
        if (!isFinite(v) || v > 0x10ffff) return all
        return String.fromCodePoint(v)
      })
    return ok([
      row('输入', s),
      row('解码文本', decoded),
      row('解码后字符数', Array.from(decoded).length),
      row('解码后码点', Array.from(decoded).map(function (ch) {
        return 'U+' + padLeft(ch.codePointAt(0).toString(16).toUpperCase(), 4, '0')
      }).join('  '))
    ])
  }
  const chars = Array.from(s)
  const u = chars.map(function (ch) {
    const cp = ch.codePointAt(0)
    return cp > 0xffff ? '\\u{' + cp.toString(16).toUpperCase() + '}' : '\\u' + padLeft(cp.toString(16).toUpperCase(), 4, '0')
  }).join('')
  const hexEnt = chars.map(function (ch) { return '&#x' + ch.codePointAt(0).toString(16).toUpperCase() + ';' }).join('')
  const decEnt = chars.map(function (ch) { return '&#' + ch.codePointAt(0) + ';' }).join('')
  return ok([
    row('输入文本', s),
    row('\\uXXXX / \\u{XXXXX}', u),
    row('HTML 十六进制实体', hexEnt),
    row('HTML 十进制实体', decEnt),
    row('码点列表', chars.map(function (ch) {
      return 'U+' + padLeft(ch.codePointAt(0).toString(16).toUpperCase(), 4, '0')
    }).join('  ')),
    row('提示', '大于 U+FFFF 的字符用 \\u{...} 形式表示；粘贴带 \\u 或 &# 的文本会自动解码')
  ])
}

function runHtml (raw) {
  const s = String(raw || '')
  if (!s) return fail('请输入要转义或反转义的文本')
  return ok([
    row('HTML 转义', htmlEscape(s)),
    row('HTML 反转义', htmlUnescape(s)),
    row('输入字符数', Array.from(s).length),
    row('提示', '处理 &、<、>、双引号、单引号及常用命名/数字实体；只做字符串替换，不解析或执行 HTML')
  ])
}

function runJson (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入 JSON 文本')
  let obj
  try { obj = JSON.parse(s) } catch (e) { return fail('JSON 解析失败：' + e.message) }
  const pretty = JSON.stringify(obj, null, 2)
  const mini = JSON.stringify(obj)
  const kind = Array.isArray(obj) ? '数组' : (obj === null ? 'null' : typeof obj)
  const topCount = Array.isArray(obj) ? obj.length : (obj && typeof obj === 'object' ? Object.keys(obj).length : 0)
  return ok([
    row('类型', kind),
    row('顶层元素 / 键数', topCount),
    row('格式化（缩进 2）', pretty),
    row('压缩后', mini),
    row('压缩后字符数', mini.length),
    row('压缩后 UTF-8 字节数', utf8Bytes(mini).length),
    row('作为字符串字面量', JSON.stringify(mini))
  ])
}

function runTextStat (raw) {
  const s = String(raw || '')
  if (!s) return fail('请输入或粘贴一段文本')
  const chars = Array.from(s)
  const lines = s.split(/\r\n|\r|\n/)
  const englishWords = s.trim() ? s.trim().split(/[\s\u3000]+/).filter(function (x) { return x.length > 0 }).length : 0
  let longest = 0
  for (let i = 0; i < lines.length; i++) longest = Math.max(longest, Array.from(lines[i]).length)
  return ok([
    row('字符数（Unicode 码点）', chars.length),
    row('UTF-16 长度', s.length),
    row('UTF-8 字节数', utf8Bytes(s).length),
    row('行数', lines.length),
    row('非空白字符数', s.replace(/\s/g, '').length),
    row('英文词数（按空白估算）', englishWords),
    row('中文字符数', (s.match(/[\u4e00-\u9fa5]/g) || []).length),
    row('数字字符数', (s.match(/\d/g) || []).length),
    row('英文字母数', (s.match(/[A-Za-z]/g) || []).length),
    row('最长行字符数', longest),
    row('提示', 'emoji 按 1 个码点计，但 UTF-16 长度为 2、UTF-8 常为 4 字节')
  ])
}

function wordsOf (s) {
  return String(s)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^0-9A-Za-z\u4e00-\u9fa5]+/)
    .filter(function (x) { return x.length > 0 })
}
function runCase (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入词组或标识符，例如 userLoginCount')
  const w = wordsOf(s)
  if (w.length === 0) return fail('未识别到可转换的字母、数字或中文')
  const low = w.map(function (x) { return x.toLowerCase() })
  const snake = low.join('_')
  const cap = low.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1) })
  return ok([
    row('识别出的词', w.join(' | ')),
    row('snake_case', snake),
    row('kebab-case', low.join('-')),
    row('camelCase', low.map(function (x, i) { return i === 0 ? x : x.charAt(0).toUpperCase() + x.slice(1) }).join('')),
    row('PascalCase', cap.join('')),
    row('CONSTANT_CASE', snake.toUpperCase()),
    row('全小写空格分隔', low.join(' ')),
    row('首字母大写空格分隔', cap.join(' ')),
    row('提示', '中文按整段保留；数字与缩写不做语义拆分，结果可自行微调')
  ])
}

// ---------- 哈希与校验 ----------

function md5Hex (str) {
  const bytes = utf8Bytes(str)
  const bitLen = bytes.length * 8
  const buf = bytes.slice()
  buf.push(0x80)
  while (buf.length % 64 !== 56) buf.push(0)
  const hi = Math.floor(bitLen / 0x100000000)
  const lo = bitLen >>> 0
  buf.push(
    lo & 255, (lo >>> 8) & 255, (lo >>> 16) & 255, (lo >>> 24) & 255,
    hi & 255, (hi >>> 8) & 255, (hi >>> 16) & 255, (hi >>> 24) & 255
  )
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
  ]
  const K = []
  for (let i = 0; i < 64; i++) K.push((Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296)) >>> 0)

  let a0 = 0x67452301
  let b0 = 0xefcdab89
  let c0 = 0x98badcfe
  let d0 = 0x10325476
  for (let off = 0; off < buf.length; off += 64) {
    const M = []
    for (let j = 0; j < 16; j++) {
      const k = off + j * 4
      M.push((buf[k] | (buf[k + 1] << 8) | (buf[k + 2] << 16) | (buf[k + 3] << 24)) >>> 0)
    }
    let A = a0
    let B = b0
    let C = c0
    let D = d0
    for (let i = 0; i < 64; i++) {
      let F
      let g
      if (i < 16) { F = (B & C) | ((~B) & D); g = i }
      else if (i < 32) { F = (D & B) | ((~D) & C); g = (5 * i + 1) % 16 }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16 }
      else { F = C ^ (B | (~D)); g = (7 * i) % 16 }
      const sum = (A + F + K[i] + M[g]) >>> 0
      const rot = ((sum << S[i]) | (sum >>> (32 - S[i]))) >>> 0
      const tmpD = D
      D = C
      C = B
      B = (B + rot) >>> 0
      A = tmpD
    }
    a0 = (a0 + A) >>> 0
    b0 = (b0 + B) >>> 0
    c0 = (c0 + C) >>> 0
    d0 = (d0 + D) >>> 0
  }
  const words = [a0, b0, c0, d0]
  let out = ''
  for (let i = 0; i < words.length; i++) {
    for (let j = 0; j < 4; j++) out += hexByte((words[i] >>> (j * 8)) & 255)
  }
  return out
}

function sha1Hex (str) {
  const bytes = utf8Bytes(str)
  const bitLen = bytes.length * 8
  const buf = bytes.slice()
  buf.push(0x80)
  while (buf.length % 64 !== 56) buf.push(0)
  const hi = Math.floor(bitLen / 0x100000000)
  const lo = bitLen >>> 0
  // SHA-1 的长度字段是 64 位大端（MD5 是小端，两者不能共用同一段填充）
  buf.push(
    (hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
    (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255
  )
  let h0 = 0x67452301
  let h1 = 0xefcdab89
  let h2 = 0x98badcfe
  let h3 = 0x10325476
  let h4 = 0xc3d2e1f0
  const w = []
  for (let off = 0; off < buf.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      const k = off + i * 4
      w[i] = (buf[k] << 24 | buf[k + 1] << 16 | buf[k + 2] << 8 | buf[k + 3]) >>> 0
    }
    for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1)
    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4
    for (let i = 0; i < 80; i++) {
      let f
      let k
      if (i < 20) { f = (b & c) | ((~b) & d); k = 0x5a827999 }
      else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1 }
      else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc }
      else { f = b ^ c ^ d; k = 0xca62c1d6 }
      const t = (rotl(a, 5) + f + e + k + w[i]) >>> 0
      e = d
      d = c
      c = rotl(b, 30)
      b = a
      a = t
    }
    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
  }
  return [h0, h1, h2, h3, h4].map(function (x) {
    return padLeft(x.toString(16), 8, '0')
  }).join('')
}

function crc32Hex (str) {
  const bytes = utf8Bytes(str)
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    c = (c ^ bytes[i]) >>> 0
    for (let j = 0; j < 8; j++) c = ((c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0)) >>> 0
  }
  return padLeft(((c ^ 0xffffffff) >>> 0).toString(16), 8, '0')
}

function runHash (raw) {
  const s = String(raw || '')
  if (!s) return fail('请输入要计算的字符串')
  const bytes = utf8Bytes(s)
  let fnv = 0x811c9dc5
  let djb = 5381
  for (let i = 0; i < bytes.length; i++) {
    fnv = Math.imul(fnv ^ bytes[i], 0x01000193) >>> 0
    djb = (Math.imul(djb, 33) ^ bytes[i]) >>> 0
  }
  return ok([
    row('MD5', md5Hex(s)),
    row('SHA-1', sha1Hex(s)),
    row('CRC32', crc32Hex(s).toUpperCase()),
    row('FNV-1a (32 位)', padLeft(fnv.toString(16), 8, '0') + '  /  十进制 ' + fnv),
    row('DJB2 (32 位)', padLeft(djb.toString(16), 8, '0') + '  /  十进制 ' + djb),
    row('输入字节数', bytes.length)
  ])
}

function runJwt (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入 JWT 字符串')
  const parts = s.split('.')
  if (parts.length !== 2 && parts.length !== 3) return fail('JWT 通常为 header.payload.signature 三段（也可只给前两段）')
  const hb = b64DecodeBytes(parts[0])
  const pb = b64DecodeBytes(parts[1])
  if (hb === null || pb === null) return fail('header 或 payload 不是合法的 Base64URL 串')
  const ht = utf8Decode(hb)
  const pt = utf8Decode(pb)
  if (ht === null || pt === null) return fail('解码结果不是合法 UTF-8 文本')
  let prettyH = ht
  let prettyP = pt
  let payload = null
  try { prettyH = JSON.stringify(JSON.parse(ht), null, 2); } catch (e) { /* 保留原文 */ }
  try { payload = JSON.parse(pt); prettyP = JSON.stringify(payload, null, 2); } catch (e) { /* 保留原文 */ }
  const rows = [
    row('段数', parts.length),
    row('Header', prettyH),
    row('Payload', prettyP),
    row('签名段长度', parts.length === 3 ? parts[2].length : 0),
    row('提示', '仅在本机查看内容，不校验签名、不联网、不判断 Token 是否有效')
  ]
  if (payload && typeof payload === 'object') {
    if (payload.exp && isFinite(Number(payload.exp))) rows.push(row('exp（本机时区）', fmtLocal(new Date(Number(payload.exp) * 1000))))
    if (payload.iat && isFinite(Number(payload.iat))) rows.push(row('iat（本机时区）', fmtLocal(new Date(Number(payload.iat) * 1000))))
  }
  return ok(rows)
}

function randFrom (chars, len) {
  let out = ''
  for (let i = 0; i < len; i++) out += chars.charAt(Math.floor(Math.random() * chars.length))
  return out
}
function runUuid (raw, extra) {
  const s = String(raw || '32').trim()
  const n = Number(s)
  if (!Number.isInteger(n) || n < 4 || n > 128) return fail('长度应为 4–128 的整数')
  const m = String(extra || 'hex').trim().toLowerCase()
  let chars = '0123456789abcdef'
  let label = 'hex（0-9a-f）'
  if (m === 'alnum' || m === 'a') { chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; label = 'alnum（字母数字）' }
  else if (m === 'num' || m === 'n') { chars = '0123456789'; label = 'num（纯数字）' }
  else if (m !== 'hex' && m !== 'h') return fail('字符集只能是 hex / alnum / num')
  const h = randFrom('0123456789abcdef', 32)
  const variant = ['8', '9', 'a', 'b'][Math.floor(Math.random() * 4)]
  const uuid = h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-' + variant + h.slice(17, 20) + '-' + h.slice(20, 32)
  return ok([
    row('长度 / 字符集', n + ' / ' + label),
    row('UUID v4', uuid),
    row('随机串 1', randFrom(chars, n)),
    row('随机串 2', randFrom(chars, n)),
    row('随机串 3', randFrom(chars, n)),
    row('提示', '由本机随机数生成，仅用于测试与示例数据，不适用于密码、令牌等安全场景')
  ])
}

// ---------- 时间与正则 ----------

function runTs (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入时间戳或日期')

  if (/^\d{1,13}$/.test(s)) {
    let ms = Number(s)
    if (s.length <= 10) ms = ms * 1000
    const d = new Date(ms)
    if (isNaN(d.getTime())) return fail('时间戳超出可解析范围')
    const diff = Math.round((d.getTime() - Date.now()) / 1000)
    return ok([
      row('本机时区时间', fmtLocal(d)),
      row('星期', weekOf(d)),
      row('UTC 时间', d.toISOString()),
      row('秒级时间戳', String(Math.floor(ms / 1000))),
      row('毫秒级时间戳', String(ms)),
      row('ISO 8601', d.toISOString()),
      row('当年第几天', dayOfYear(d)),
      row('相对现在', diff === 0 ? '就是现在' : (diff > 0 ? '距今约 ' + fmtNum(diff / 86400, 2) + ' 天后' : '距今约 ' + fmtNum(-diff / 86400, 2) + ' 天前'))
    ])
  }

  const norm = s.replace(/-/g, '/').replace('T', ' ').replace(/\.\d+$/, '')
  const d = new Date(norm)
  if (isNaN(d.getTime())) return fail('日期格式无法识别，示例：2026-11-17 09:00:00')
  const ms = d.getTime()
  return ok([
    row('输入日期（本机时区）', fmtLocal(d)),
    row('秒级时间戳', String(Math.floor(ms / 1000))),
    row('毫秒级时间戳', String(ms)),
    row('UTC 时间', d.toISOString()),
    row('星期', weekOf(d)),
    row('当年第几天', dayOfYear(d))
  ])
}

function runDuration (raw) {
  const s = String(raw || '').trim().toLowerCase()
  if (!s) return fail('请输入时长，例如 1h30m、90m、01:30:00')
  let total = 0
  if (/^\d+(?:\.\d+)?$/.test(s)) {
    total = Number(s)
  } else if (/^\d+:\d{1,2}(?::\d{1,2})?$/.test(s)) {
    const p = s.split(':').map(Number)
    if (p.length === 2) total = p[0] * 60 + p[1]
    else total = p[0] * 3600 + p[1] * 60 + p[2]
  } else {
    const factors = { ms: 0.001, s: 1, m: 60, h: 3600, d: 86400, w: 604800 }
    const re = /(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w)/g
    let rest = s
    let hit = 0
    let m
    while ((m = re.exec(s)) !== null) {
      total += Number(m[1]) * factors[m[2]]
      hit++
      rest = rest.replace(m[0], '')
    }
    rest = rest.replace(/[\s,，+]/g, '')
    if (hit === 0 || rest.length > 0) return fail('无法识别时长，示例：1h30m、90m、01:30:00、3661')
  }
  if (!isFinite(total) || total < 0) return fail('时长无法计算，请检查输入')
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const mi = Math.floor((total % 3600) / 60)
  const ss = total % 60
  return ok([
    row('输入', s),
    row('总秒数', fmtNum(total, 3)),
    row('总毫秒', fmtNum(total * 1000, 0)),
    row('拆分', d + ' 天 ' + h + ' 小时 ' + mi + ' 分 ' + fmtNum(ss, 3) + ' 秒'),
    row('HH:MM:SS', pad2(Math.floor(total / 3600)) + ':' + pad2(mi) + ':' + pad2(Math.floor(ss))),
    row('天数 / 小时 / 分钟', fmtNum(total / 86400, 4) + '  /  ' + fmtNum(total / 3600, 4) + '  /  ' + fmtNum(total / 60, 3)),
    row('周', fmtNum(total / 604800, 4)),
    row('提示', '纯数字按「秒」处理；支持 w/d/h/m/s/ms 组合与 h:mm:ss、mm:ss')
  ])
}

function parseDateLoose (s) {
  const t = String(s).trim().replace(/-/g, '/').replace('T', ' ').replace(/\.\d+$/, '')
  const d = new Date(t)
  if (isNaN(d.getTime())) return null
  return d
}
function runDateCalc (raw) {
  const s = String(raw || '').trim()
  if (!s) return fail('请输入日期表达式，例如 2026-11-18 - 2026-01-01')
  const m = s.match(/^(.+?)\s+([+-])\s+(.+)$/)
  if (!m) return fail('格式示例：2026-11-18 - 2026-01-01 或 2026-01-01 + 100（+ / - 两侧要留空格）')
  const a = parseDateLoose(m[1])
  if (!a) return fail('左侧日期无法识别，示例 2026-11-18')
  if (m[2] === '-') {
    const b = parseDateLoose(m[3])
    if (!b) return fail('右侧日期无法识别，示例 2026-01-01')
    const diff = Math.round((a.getTime() - b.getTime()) / 86400000)
    return ok([
      row('日期 A', fmtLocal(a).slice(0, 10)),
      row('日期 B', fmtLocal(b).slice(0, 10)),
      row('相差天数（A - B）', diff + ' 天'),
      row('相差周数', fmtNum(diff / 7, 2) + ' 周'),
      row('绝对值', Math.abs(diff) + ' 天'),
      row('A 是当年第几天', dayOfYear(a)),
      row('A 星期', weekOf(a)),
      row('提示', '按本机时区的自然日计算，不含节假日与工作日判断')
    ])
  }
  const n = Number(m[3])
  if (!Number.isInteger(n) || Math.abs(n) > 36500) return fail('加减天数应为 -36500 ~ 36500 的整数')
  const r = new Date(a.getTime() + n * 86400000)
  return ok([
    row('起始日期', fmtLocal(a).slice(0, 10)),
    row('加减天数', (n >= 0 ? '+' : '') + n + ' 天'),
    row('结果日期', fmtLocal(r).slice(0, 10)),
    row('结果星期', weekOf(r)),
    row('结果当年第几天', dayOfYear(r)),
    row('结果时间戳（秒）', String(Math.floor(r.getTime() / 1000))),
    row('提示', '按本机时区的自然日累加，未考虑夏令时与节假日')
  ])
}

// 正则工具：主输入 = 待匹配文本，第二输入 = 表达式，标志固定 gi（全局、忽略大小写）。
function runRegexCore (text, p) {
  if (!text) return fail('请输入待匹配的文本')
  if (!p) return fail('请输入正则表达式')
  let re
  try { re = new RegExp(p, 'gi') } catch (e) { return fail('正则表达式语法错误：' + e.message) }
  const found = []
  let m
  let guard = 0
  while ((m = re.exec(text)) !== null && guard < 100) {
    found.push({ text: m[0], index: m.index, groups: m.length > 1 ? m.slice(1) : [] })
    guard++
    if (m[0] === '') re.lastIndex++
  }
  const rows = [
    row('表达式', p),
    row('使用标志', 'g（全局）+ i（忽略大小写）'),
    row('是否匹配', found.length > 0 ? '是' : '否'),
    row('匹配次数', found.length + (guard >= 100 ? '（已截断至 100 条）' : ''))
  ]
  const show = found.slice(0, 20)
  for (let i = 0; i < show.length; i++) {
    const item = show[i]
    const end = item.index + item.text.length
    let line = '「' + item.text + '」 位置 ' + item.index + '-' + end
    if (item.groups.length > 0) line += '  分组：' + item.groups.join(' | ')
    rows.push(row('匹配 ' + (i + 1), line))
  }
  if (found.length > 20) rows.push(row('提示', '仅展示前 20 条匹配结果'))
  return ok(rows)
}

// ---------- 分发 ----------

// ---------- TCP 三次握手 / 四次挥手：按输入的 ISN 计算每一步 seq / ack / 标志 ----------

const SEQ_WRAP = 4294967296

function seqAdd (n, k) {
  return (n + k) % SEQ_WRAP
}

function parseIsn (raw) {
  const s = String(raw || '').trim()
  if (!/^(?:0x[0-9a-fA-F]{1,8}|\d{1,10})$/.test(s)) return null
  const n = /^0x/i.test(s) ? parseInt(s.slice(2), 16) : Number(s)
  if (!isFinite(n) || n < 0 || n >= SEQ_WRAP) return null
  return Math.floor(n)
}

function runTcpFlow (rawX, rawY) {
  const x = parseIsn(rawX)
  const y = parseIsn(rawY)
  if (x === null || y === null) return fail('初始序号请填 0 ~ 4294967295 的整数（可写 0x 十六进制），示例：1000 与 5000')
  const cx1 = seqAdd(x, 1)
  const sy1 = seqAdd(y, 1)
  const u = cx1
  const v = sy1
  const u1 = seqAdd(u, 1)
  const v1 = seqAdd(v, 1)
  return ok([
    row('输入 x / y', '客户端 ISN x=' + x + '，服务端 ISN y=' + y + '（32 位序号空间，超过 4294967295 自动回绕到 0）'),
    row('握手 ① C→S · SYN', 'SYN=1 ACK=0 FIN=0 | seq=' + x + ' | ack=0（ACK=0，确认号无效） | C: CLOSED → SYN_SENT'),
    row('握手 ② S→C · SYN+ACK', 'SYN=1 ACK=1 FIN=0 | seq=' + y + ' | ack=' + cx1 + '（=x+1，SYN 占 1 个序号） | S: LISTEN → SYN_RCVD'),
    row('握手 ③ C→S · ACK', 'SYN=0 ACK=1 FIN=0 | seq=' + cx1 + ' | ack=' + sy1 + '（=y+1） | 双方进入 ESTABLISHED'),
    row('握手后两端序号', 'C: seq=' + cx1 + '；S: seq=' + sy1 + '。第 ③ 步纯 ACK 不带 SYN/FIN、不含数据，不消耗序号'),
    row('挥手 ① C→S · FIN', 'FIN=1 ACK=1 | seq=' + u + ' | ack=' + v + ' | C: ESTABLISHED → FIN_WAIT_1'),
    row('挥手 ② S→C · ACK', 'FIN=0 ACK=1 | seq=' + v + ' | ack=' + u1 + '（=u+1，FIN 占 1 个序号） | S: → CLOSE_WAIT；C: → FIN_WAIT_2（半关闭）'),
    row('挥手 ③ S→C · FIN', 'FIN=1 ACK=1 | seq=' + v + ' | ack=' + u1 + ' | S: CLOSE_WAIT → LAST_ACK'),
    row('挥手 ④ C→S · ACK', 'FIN=0 ACK=1 | seq=' + u1 + ' | ack=' + v1 + '（=v+1） | C: → TIME_WAIT（等 2MSL）→ CLOSED；S: 收到即 CLOSED'),
    row('seq 是什么', '本报文所发送数据的第一个字节的序号，由本端 ISN 起算，每发 1 字节 +1；SYN 与 FIN 虽不带数据也各占 1 个序号，纯 ACK 不占。'),
    row('ack 是什么', 'ACK=1 时才有效，值 = 期望收到的下一字节序号 = 对端 seq + 本报文接收的字节数。握手 ② 的 ack=x+1、挥手 ② 的 ack=u+1，都是「SYN / FIN 各算 1 字节」的结果。'),
    row('SYN / ACK / FIN', '都是 TCP 首部里的 1 bit 标志位，不是数值：SYN 发起连接、FIN 请求关闭本方向、ACK 表示确认号字段有效。大写 ACK 是标志，小写 ack 是 32 位确认号数值，别混。'),
    row('ISN 不是 0', '真实初始序号按时间与连接随机生成，防止旧连接的迟到报文被误收、也降低序号猜测攻击风险；这里填的 x / y 只为把计算过程摊开看。Wireshark 默认显示相对序号，关掉 Relative sequence numbers 才能对上绝对值。'),
    row('为什么握手是三次', '两次只能证明 C 能发、S 能收，无法确认 C 的接收能力与 S 的发送能力；三次是建立可靠全双工连接的最小次数，也让历史上失效的重复 SYN 不会造成错误建连。'),
    row('为什么挥手是四次', 'TCP 全双工，两个方向要各自独立关闭；S 收到 C 的 FIN 时可能还有数据要发，只能先回 ACK 进入 CLOSE_WAIT（半关闭），发完再补自己的 FIN，所以中间两步通常不能合并。'),
    row('TIME_WAIT 与 2MSL', '主动关闭方发完最后一个 ACK 后等 2×MSL：① 若该 ACK 丢失，能响应对端重发的 FIN；② 让本次连接的迟到报文在网络中消散，不污染同一四元组的新连接。'),
    row('有数据时怎么推', '建连后若 C 发了 M 字节、S 发了 N 字节：挥手 ① 的 seq = ' + cx1 + '+M，S 的 seq = ' + sy1 + '+N；ack 始终 = 对端 seq + 本次收到字节数（SYN / FIN 各算 1）。本工具按 M=N=0 演示。'),
    row('UDP 为什么没有握手', 'UDP 无连接：没有 SYN / FIN，没有 seq / ack，也没有握手与挥手；首部仅 8 字节（源端口、目的端口、长度、校验和），发出去不保证到达、不保序、不重传。要可靠性得用 TCP，或在应用层自己实现确认与重传（如 QUIC）。')
  ])
}

function getTool (type) {
  for (let i = 0; i < TOOLS.length; i++) {
    if (TOOLS[i].key === type) return TOOLS[i]
  }
  return TOOLS[0]
}

function run (type, value, extra) {
  switch (type) {
    case 'ip': return runIp(value)
    case 'subnet': return runSubnet(value, extra)
    case 'ipint': return runIpInt(value)
    case 'tcp': return runTcpFlow(value, extra)
    case 'base': return runBase(value, extra)
    case 'bit': return runBit(value)
    case 'bytes': return runBytes(value)
    case 'color': return runColor(value)
    case 'enc': return runEnc(value)
    case 'b64': return runB64(value, extra)
    case 'url': return runUrl(value)
    case 'unicode': return runUnicode(value)
    case 'html': return runHtml(value)
    case 'json': return runJson(value)
    case 'textstat': return runTextStat(value)
    case 'case': return runCase(value)
    case 'hash': return runHash(value)
    case 'jwt': return runJwt(value)
    case 'uuid': return runUuid(value, extra)
    case 'ts': return runTs(value)
    case 'duration': return runDuration(value)
    case 'datecalc': return runDateCalc(value)
    case 'regex': return runRegexCore(value, extra)
    default: return fail('未知的工具类型')
  }
}

const API = {
  TOOLS: TOOLS,
  getTool: getTool,
  run: run,
  colorInfo: colorInfo
}

// 同时兼容 Node（测试/复用）与浏览器（本机计算界面）。
if (typeof module !== 'undefined' && module.exports) module.exports = API
if (typeof window !== 'undefined') window.Calc = API
