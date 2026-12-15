/**
 * Đồng bộ thư mục gốc (templates/, shared/, templates-catalog.js, index.html)
 * vào public/ trước khi chạy Next.js dev/build.
 *
 * - Khi chạy `npm run dev` (predev): copy nguyên bản để code/debug nhanh.
 * - Khi chạy `npm run build` (prebuild) hoặc truyền cờ `--protect` / `SYNC_PROTECT=1`:
 *   1. Tách toàn bộ <script> inline trong public/*.html ra file ._s<N>.min.js riêng
 *   2. Xóa comment HTML/CSS/JS
 *   3. Minify CSS & HTML
 *   4. Minify (Terser) + Obfuscate JS (javascript-obfuscator) với identifiersPrefix riêng từng file
 *   5. Gắn Domain Lock + chặn F12/Ctrl+U/Ctrl+S/chuột phải nhẹ vào các bundle public/
 *   Lưu ý: Tuyệt đối KHÔNG đụng vào file source gốc trong templates/, shared/, index.html.
 */
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const pubDir = path.join(root, 'public');

const protectMode =
  process.env.npm_lifecycle_event === 'prebuild' ||
  process.argv.includes('--protect') ||
  process.env.SYNC_PROTECT === '1';

const verbose = process.argv.includes('--verbose');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function cleanPublicManagedTargets() {
  fs.mkdirSync(pubDir, { recursive: true });
  for (const dirName of ['templates', 'shared']) {
    const target = path.join(pubDir, dirName);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
  for (const entry of fs.readdirSync(pubDir)) {
    if (/^_home_s\d+\.min\.js$/.test(entry)) {
      fs.rmSync(path.join(pubDir, entry), { force: true });
    }
  }
}

function walkFiles(dir, predicate, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkFiles(full, predicate, results);
    } else if (predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

function loadEnvDomainValues() {
  const keys = [
    'ALLOWED_DOMAINS',
    'NEXT_PUBLIC_SITE_URL',
    'SITE_URL',
    'VERCEL_URL',
    'VERCEL_PROJECT_PRODUCTION_URL'
  ];
  const rawValues = [];
  for (const k of keys) {
    if (process.env[k]) rawValues.push(process.env[k]);
  }
  let strict = process.env.STRICT_DOMAIN_LOCK === '1';

  for (const envName of ['.env', '.env.local', '.env.production']) {
    const envPath = path.join(root, envName);
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const key = m[1];
      const val = m[2].replace(/^["']|["']$/g, '').trim();
      if (keys.includes(key) && val) rawValues.push(val);
      if (key === 'STRICT_DOMAIN_LOCK' && val === '1') strict = true;
    }
  }

  const exactHosts = new Set([
    'localhost',
    '127.0.0.1',
    '::1',
    '[::1]',
    'dieubatngo.ap.vn',
    'www.dieubatngo.ap.vn'
  ]);
  const suffixHosts = new Set();
  if (!strict) {
    suffixHosts.add('.vercel.app');
    suffixHosts.add('.workers.dev'); // phương án dự phòng Cloudflare
  }

  for (const raw of rawValues) {
    for (const token of raw.split(/[,\s;]+/)) {
      const cleaned = token.trim().toLowerCase();
      if (!cleaned) continue;
      if (cleaned.startsWith('*.')) {
        suffixHosts.add(cleaned.slice(1)); // keep leading dot e.g. '.example.com'
        continue;
      }
      try {
        const candidate = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
        const parsed = new URL(candidate);
        if (parsed.hostname) exactHosts.add(parsed.hostname.toLowerCase());
      } catch (_) {
        const hostOnly = cleaned.replace(/^\/+/, '').split('/')[0].split(':')[0];
        if (hostOnly) exactHosts.add(hostOnly);
      }
    }
  }

  return {
    exact: Array.from(exactHosts),
    suffixes: Array.from(suffixHosts)
  };
}

function buildDomainLockSnippet(domainCfg) {
  return `;(function(){
var l=typeof window!=="undefined"?window.location:null;
if(!l)return;
var p=(l.protocol||"").toLowerCase();
var h=(l.hostname||"").toLowerCase();
var ex=${JSON.stringify(domainCfg.exact)};
var sf=${JSON.stringify(domainCfg.suffixes)};
var ok=false;
if(p==="http:"||p==="https:"){
if(ex.indexOf(h)!==-1){ok=true;}
else{
for(var i=0;i<sf.length;i++){
var s=sf[i];
if(h===s.slice(1)||(h.length>s.length&&h.slice(h.length-s.length)===s)){ok=true;break;}
}
}
}
if(!ok){
try{if(typeof window.stop==="function")window.stop();}catch(_e){}
var msg='<div style="position:fixed;inset:0;z-index:2147483647;background:#07050c;color:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px"><div style="font-size:40px;margin-bottom:12px">🔒</div><h2 style="margin:0 0 8px;font-size:20px;font-weight:700">Nội dung được bảo vệ bản quyền</h2><p style="margin:0;color:#94a3b8;font-size:14px;max-width:420px;line-height:1.5">Trang này không được phép chạy trên tên miền hoặc môi trường ngoại tuyến này.</p></div>';
var lockUi=function(){
try{
if(document.body)document.body.innerHTML=msg;
else if(document.documentElement)document.documentElement.innerHTML="<body>"+msg+"</body>";
}catch(_e){}
};
lockUi();
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",lockUi);}
throw new Error("Unauthorized host");
}
})();\n`;
}

function buildAntiInspectSnippet() {
  return `;(function(){
if(typeof window==="undefined"||window.__pGuardReady)return;
window.__pGuardReady=true;
document.addEventListener("contextmenu",function(e){
var t=e.target;
if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable))return;
e.preventDefault();
});
document.addEventListener("keydown",function(e){
var k=(e.key||"").toUpperCase();
var m=e.ctrlKey||e.metaKey;
if(k==="F12"||e.keyCode===123||(m&&e.shiftKey&&(k==="I"||k==="J"||k==="C"))||(m&&(k==="U"||k==="S"))){
e.preventDefault();
e.stopPropagation();
return false;
}
},true);
})();\n`;
}

function minifyCss(css) {
  const tokens = [];
  let out = css.replace(
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\((?:[^)"']|"[^"]*"|'[^']*')*\))|\/\*[\s\S]*?\*\//g,
    (match, strOrUrl) => {
      if (!strOrUrl) return '';
      const key = `__CSSTOK_${tokens.length}__`;
      tokens.push(strOrUrl);
      return key;
    }
  );
  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;\}/g, '}')
    .trim();
  return out.replace(/__CSSTOK_(\d+)__/g, (_, i) => tokens[Number(i)]);
}

function minifyHtmlKeepBlocks(html) {
  const preserved = [];
  const mask = (block) => {
    const key = `__HTMLBLK_${preserved.length}__`;
    preserved.push(block);
    return key;
  };

  let out = html.replace(
    /(<script\b[^>]*>[\s\S]*?<\/script>)|(<style\b[^>]*>[\s\S]*?<\/style>)|(<pre\b[^>]*>[\s\S]*?<\/pre>)|(<textarea\b[^>]*>[\s\S]*?<\/textarea>)/gi,
    (m) => mask(m)
  );

  out = out
    .replace(/[ \t]*\r?\n[ \t]*/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/>\s+(?=<(?:\/?(?:html|head|body|meta|link|title|script|style))\b)/gi, '>')
    .replace(/(<\/(?:head|meta|link|title|script|style)>)\s+</gi, '$1<')
    .trim();

  return out.replace(/__HTMLBLK_(\d+)__/g, (_, i) => preserved[Number(i)]);
}

function processHtmlFile(htmlPath, domainSnippet, antiInspectSnippet) {
  let html = fs.readFileSync(htmlPath, 'utf8');

  // 1. Strip HTML comments ONLY outside <script> and <style>
  html = html.replace(
    /(<script\b[^>]*>[\s\S]*?<\/script>)|(<style\b[^>]*>[\s\S]*?<\/style>)|(<!--[\s\S]*?-->)/gi,
    (m, scriptBlk, styleBlk, commentBlk) => (commentBlk ? '' : m)
  );

  // 2. Minify inline <style> blocks
  html = html.replace(/<style(\b[^>]*)>([\s\S]*?)<\/style>/gi, (m, attrs, css) => {
    const minCss = minifyCss(css);
    return minCss ? `<style${attrs}>${minCss}</style>` : '';
  });

  // 3. Extract inline classic <script> tags into external files in the same folder
  const isHome = htmlPath === path.join(pubDir, 'home.html');
  const dir = path.dirname(htmlPath);
  const extractedFiles = [];
  let scriptIdx = 0;

  html = html.replace(/<script(\b[^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs, code) => {
    if (/\bsrc\s*=/i.test(attrs)) return m;
    const typeMatch = attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const scriptType = (typeMatch ? typeMatch[1] || typeMatch[2] || typeMatch[3] || '' : '')
      .trim()
      .toLowerCase();
    if (
      scriptType &&
      scriptType !== 'text/javascript' &&
      scriptType !== 'application/javascript' &&
      scriptType !== 'application/ecmascript' &&
      scriptType !== 'text/ecmascript'
    ) {
      return m;
    }

    const trimmed = code.trim();
    if (!trimmed) return '';

    const fileName = isHome ? `_home_s${scriptIdx}.min.js` : `_s${scriptIdx}.min.js`;
    const filePath = path.join(dir, fileName);

    let bundleCode = '';
    if (scriptIdx === 0) {
      bundleCode += domainSnippet;
      if (isHome) bundleCode += antiInspectSnippet;
    }
    bundleCode += trimmed;

    fs.writeFileSync(filePath, bundleCode, 'utf8');
    extractedFiles.push(filePath);
    scriptIdx += 1;

    const cleanAttrs = attrs
      .replace(/\s*\b(?:async|defer)\b(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi, '')
      .trim();
    const extraAttrStr = cleanAttrs ? ` ${cleanAttrs}` : '';
    const srcRef = isHome ? `/${fileName}` : `./${fileName}`;
    return `<script src="${srcRef}"${extraAttrStr}></script>`;
  });

  // 4. Compact HTML whitespace
  html = minifyHtmlKeepBlocks(html);
  fs.writeFileSync(htmlPath, html, 'utf8');

  return extractedFiles;
}

async function protectAllPublicAssets() {
  const { minify } = require('terser');
  const JavaScriptObfuscator = require('javascript-obfuscator');

  const domainCfg = loadEnvDomainValues();
  const domainSnippet = buildDomainLockSnippet(domainCfg);
  const antiInspectSnippet = buildAntiInspectSnippet();

  // 1. Protect HTML files & extract inline <script>s
  const htmlFiles = walkFiles(path.join(pubDir, 'templates'), (f) => f.endsWith('.html'));
  const homeHtml = path.join(pubDir, 'home.html');
  if (fs.existsSync(homeHtml)) htmlFiles.push(homeHtml);

  for (const htmlFile of htmlFiles) {
    processHtmlFile(htmlFile, domainSnippet, antiInspectSnippet);
  }

  // 2. Minify all CSS files in public/
  const cssFiles = walkFiles(pubDir, (f) => f.endsWith('.css'));
  for (const cssFile of cssFiles) {
    const rawCss = fs.readFileSync(cssFile, 'utf8');
    fs.writeFileSync(cssFile, minifyCss(rawCss), 'utf8');
  }

  // 3. Inject Domain Lock + anti-inspect into shared/tiktok-mode.js inside public/
  const pubTiktokMode = path.join(pubDir, 'shared', 'tiktok-mode.js');
  if (fs.existsSync(pubTiktokMode)) {
    const orig = fs.readFileSync(pubTiktokMode, 'utf8');
    fs.writeFileSync(pubTiktokMode, `${domainSnippet}${antiInspectSnippet}${orig}`, 'utf8');
  }

  // 4. Minify & Obfuscate all JS files in public/
  const jsFiles = walkFiles(pubDir, (f) => f.endsWith('.js'));
  let okCount = 0;
  for (let i = 0; i < jsFiles.length; i++) {
    const jsFile = jsFiles[i];
    const rel = path.relative(pubDir, jsFile).replace(/\\/g, '/');
    const source = fs.readFileSync(jsFile, 'utf8');

    const terserRes = await minify(source, {
      compress: {
        dead_code: true,
        passes: 2
      },
      mangle: {
        toplevel: false
      },
      format: {
        comments: false
      }
    });

    if (!terserRes || typeof terserRes.code !== 'string') {
      throw new Error(`[sync-public] Terser failed on ${rel}`);
    }

    const obfRes = JavaScriptObfuscator.obfuscate(terserRes.code, {
      compact: true,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      debugProtection: false,
      disableConsoleOutput: false,
      identifierNamesGenerator: 'hexadecimal',
      identifiersPrefix: `p${i}_`,
      log: false,
      numbersToExpressions: false,
      renameGlobals: false,
      selfDefending: false,
      simplify: true,
      splitStrings: false,
      stringArray: true,
      stringArrayCallsTransform: false,
      stringArrayEncoding: ['base64'],
      stringArrayIndexShift: true,
      stringArrayRotate: true,
      stringArrayShuffle: true,
      stringArrayWrappersCount: 1,
      stringArrayWrappersType: 'variable',
      stringArrayThreshold: 0.75,
      unicodeEscapeSequence: false
    });

    const protectedCode = obfRes.getObfuscatedCode();
    fs.writeFileSync(jsFile, protectedCode, 'utf8');
    okCount += 1;
    if (verbose) {
      console.log(`[sync-public] Protected ${rel} (${source.length} -> ${protectedCode.length} bytes)`);
    }
  }

  console.log(
    `[sync-public] Protected ${htmlFiles.length} HTML, ${cssFiles.length} CSS, ${okCount} JS files in public/ (Domain lock: exact=[${domainCfg.exact.join(',')}], suffix=[${domainCfg.suffixes.join(',')}])`
  );
}

async function main() {
  cleanPublicManagedTargets();

  copyRecursive(path.join(root, 'templates'), path.join(pubDir, 'templates'));
  copyRecursive(path.join(root, 'shared'), path.join(pubDir, 'shared'));
  copyRecursive(path.join(root, 'templates-catalog.js'), path.join(pubDir, 'templates-catalog.js'));
  copyRecursive(path.join(root, 'index.html'), path.join(pubDir, 'home.html'));

  console.log('[sync-public] Synced templates/, shared/, templates-catalog.js, and index.html -> public/');

  if (protectMode) {
    await protectAllPublicAssets();
  }
}

main().catch((err) => {
  console.error('[sync-public] Failed:', err);
  process.exit(1);
});
