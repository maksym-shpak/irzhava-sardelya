#!/usr/bin/env node
// Локальна перевірка HTML проєкту: зовнішні адреси, локальні посилання, ім'я читачки.
// Лише вбудовані модулі Node; сторінки не виконуються — аналізується статичний текст.
// Коди завершення: 0 — усі три перевірки виконано без порушень; 1 — є порушення;
// 2 — порушень немає, але перевірку імені не виконано (немає READER_NAME).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['.git', 'node_modules']);
const rawName = (process.env.READER_NAME || '').trim();
const nameLower = rawName.toLowerCase();

// Приватне значення не має потрапити у вивід, навіть якщо воно є в шляху чи адресі.
function redact(text) {
  if (!nameLower) return text;
  let out = '';
  const lower = text.toLowerCase();
  let i = 0;
  while (i < text.length) {
    if (lower.startsWith(nameLower, i)) { out += '[приховано]'; i += nameLower.length; }
    else { out += text[i++]; }
  }
  return out;
}

const issues = []; // { group: 'urls' | 'links' | 'name', file, reason }
const rel = (file) => path.relative(root, file).split(path.sep).join('/');
function report(group, file, reason) { issues.push({ group, file: rel(file), reason }); }

function listHtml(dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) result.push(...listHtml(full));
    } else if (/\.html?$/i.test(entry.name)) {
      result.push(full);
    }
  }
  return result.sort();
}

const blank = (s) => s.replace(/[^\n]/g, ' ');
const TAG_ATTRS = '(?:"[^"]*"|\'[^\']*\'|[^>"\'])*';

// Повертає текст тієї самої довжини без коментарів і тіл script/style та самі тіла.
function mask(text) {
  const bodies = [];
  const re = new RegExp(`<!--[\\s\\S]*?-->|<(script|style)\\b(${TAG_ATTRS})>([\\s\\S]*?)<\\/\\1\\s*>`, 'gi');
  const masked = text.replace(re, (m, tag, attrs, body) => {
    if (!tag) return blank(m);
    bodies.push({ kind: tag.toLowerCase(), body });
    const head = `<${tag}${attrs}>`;
    return head + blank(body) + m.slice(head.length + body.length);
  });
  return { masked, bodies };
}

function* tags(masked) {
  const re = new RegExp(`<([a-zA-Z][\\w:-]*)(${TAG_ATTRS})>`, 'g');
  let m;
  while ((m = re.exec(masked))) {
    const attrs = new Map();
    const are = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let a;
    while ((a = are.exec(m[2]))) {
      attrs.set(a[1].toLowerCase(), decodeEntities(a[2] ?? a[3] ?? a[4] ?? ''));
    }
    yield { name: m[1].toLowerCase(), attrs, index: m.index, end: m.index + m[0].length };
  }
}

function decodeEntities(s) {
  return s.replace(/&(amp|lt|gt|quot|apos|#39|#x27);/gi, (_, e) =>
    ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", '#x27': "'" })[e.toLowerCase()]);
}

// Рядкові літерали JS без коментарів: [{ value, start }] і код без коментарів не потрібен.
function jsStrings(code) {
  const out = [];
  let i = 0;
  while (i < code.length) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; }
    else if (c === '/' && code[i + 1] === '*') { const e = code.indexOf('*/', i + 2); i = e < 0 ? code.length : e + 2; }
    else if (c === '"' || c === "'" || c === '`') {
      const start = i++;
      let value = '';
      while (i < code.length && code[i] !== c && (c === '`' || code[i] !== '\n')) {
        if (code[i] === '\\') { value += code[i + 1] ?? ''; i += 2; } else { value += code[i++]; }
      }
      i++;
      out.push({ value, start });
    } else { i++; }
  }
  return out;
}

const stripCssComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ');

function cssRefs(css) {
  const refs = [];
  const text = stripCssComments(css);
  for (const m of text.matchAll(/url\(\s*(["']?)([^"')]*?)\1\s*\)/gi)) refs.push(m[2].trim());
  // Рядкові кандидати image-set() — теж адреси; url(...) усередині вже враховано вище.
  for (const m of text.matchAll(/image-set\(/gi)) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    while (i < text.length && depth > 0) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')') depth--;
      i++;
    }
    const inner = text.slice(start, i - 1);
    // Рядок — адреса лише на початку кандидата (після коми верхнього рівня); type("...") не адреса.
    let d = 0;
    let from = 0;
    const candidates = [];
    for (let k = 0; k <= inner.length; k++) {
      const ch = inner[k];
      if (ch === '(') d++;
      else if (ch === ')') d--;
      else if ((ch === ',' && d === 0) || k === inner.length) { candidates.push(inner.slice(from, k)); from = k + 1; }
    }
    for (const c of candidates) {
      const q = c.match(/^\s*([\"'])(.*?)\1/);
      if (q) refs.push(q[2].trim());
    }
  }
  for (const m of text.matchAll(/@import\s+(["'])(.*?)\1/gi)) refs.push(m[2].trim());
  return refs;
}

// SVG-атрибути, що приймають url(#id).
const SVG_URL_ATTRS = ['fill', 'stroke', 'filter', 'clip-path', 'mask', 'marker-start', 'marker-mid', 'marker-end'];
const URL_ATTRS = ['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'cite', 'background'];

// Статичні адреси в тексті JS: літерали поблизу мережевих викликів, конструктора URL і url(...).
function scriptRefs(body, source) {
  const out = [];
    const strings = jsStrings(body);
    for (const { value, start } of strings) {
      const before = body.slice(Math.max(0, start - 80), start);
      if (/^(?:[a-z][a-z0-9+.-]*:)?\/\/[^\s/]/i.test(value) && !/^(?:data|javascript):/i.test(value)) {
        out.push({ value, source });
      } else if (/\b(?:fetch|importScripts|Worker|SharedWorker|EventSource|sendBeacon|import|URL)\s*\(?\s*$/.test(before)
        || /(?<![.\w$])from\s*$/.test(before)
        || /\.open\s*\(\s*(["'`])[^"'`]*\1\s*,\s*$/.test(before)) {
        out.push({ value, source });
      }
    }
    for (const v of cssRefs(body.split('\n').filter((l) => /url\(|image-set\(/i.test(l)).join('\n'))) {
      out.push({ value: v, source });
    }
  return out;
}

// Збирає статичні адреси: { value, source }.
function collectRefs(text) {
  const { masked, bodies } = mask(text);
  const refs = [];
  for (const tag of tags(masked)) {
    for (const name of URL_ATTRS) {
      if (tag.attrs.has(name)) refs.push({ value: tag.attrs.get(name), source: `<${tag.name} ${name}>` });
    }
    if (tag.name === 'object' && tag.attrs.has('data')) refs.push({ value: tag.attrs.get('data'), source: '<object data>' });
    if (tag.attrs.has('srcset')) {
      for (const part of tag.attrs.get('srcset').split(',')) {
        const url = part.trim().split(/\s+/)[0];
        if (url) refs.push({ value: url, source: 'srcset' });
      }
    }
    for (const [name, value] of tag.attrs) {
      if (name === 'xmlns' || name.startsWith('xmlns:')) refs.push({ value, source: 'простір імен XML', external: true });
    }
    if (tag.name === 'meta' && /refresh/i.test(tag.attrs.get('http-equiv') || '')) {
      const m = /url\s*=\s*['"]?([^'";]+)/i.exec(tag.attrs.get('content') || '');
      if (m) refs.push({ value: m[1].trim(), source: 'meta refresh' });
    }
    for (const name of SVG_URL_ATTRS) {
      if (tag.attrs.has(name)) for (const v of cssRefs(tag.attrs.get(name))) refs.push({ value: v, source: name });
    }
    for (const [name, value] of tag.attrs) {
      if (name.startsWith('on')) refs.push(...scriptRefs(value, `обробник ${name}`));
    }
    if (tag.attrs.has('style')) for (const v of cssRefs(tag.attrs.get('style'))) refs.push({ value: v, source: 'style' });
  }
  for (const { kind, body } of bodies) {
    if (kind === 'style') {
      for (const v of cssRefs(body)) refs.push({ value: v, source: 'вбудований стиль' });
      continue;
    }
    refs.push(...scriptRefs(body, 'вбудований сценарій'));
  }
  return refs;
}

const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const { masked } = mask(fs.readFileSync(file, 'utf8'));
    const ids = new Set();
    for (const tag of tags(masked)) {
      if (tag.attrs.has('id')) ids.add(tag.attrs.get('id'));
      if (tag.name === 'a' && tag.attrs.has('name')) ids.add(tag.attrs.get('name'));
    }
    idCache.set(file, ids);
  }
  return idCache.get(file);
}

// Повертає шлях цілі для локального посилання або null, якщо воно вже зареєстроване як помилка.
function checkRef(file, ref) {
  const value = ref.value.trim();
  if (value === '' || /^(?:data|javascript|mailto|tel|about):/i.test(value)) return null;
  if (ref.external || /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(value) || /^(?:https?|wss?|ftp|file):/i.test(value)) {
    report('urls', file, `зовнішня адреса «${value}» (${ref.source})`);
    return null;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    report('urls', file, `непідтримувана схема в адресі «${value}» (${ref.source})`);
    return null;
  }
  if (value.startsWith('/')) {
    report('urls', file, `шлях від кореня домену «${value}» не працює в підшляху сайту (${ref.source})`);
    return null;
  }
  const hashAt = value.indexOf('#');
  const beforeHash = hashAt < 0 ? value : value.slice(0, hashAt);
  const rawFragment = hashAt < 0 ? null : value.slice(hashAt + 1);
  const pathPart = beforeHash.split('?')[0];
  let target = file;
  let fragment = null;
  try {
    if (pathPart !== '') target = path.resolve(path.dirname(file), decodeURIComponent(pathPart));
    if (rawFragment !== null) fragment = decodeURIComponent(rawFragment);
  } catch {
    report('links', file, `некоректне кодування в посиланні «${value}»`);
    return null;
  }
  const inside = path.relative(root, target);
  if (inside.startsWith('..') || path.isAbsolute(inside)) {
    report('links', file, `посилання «${value}» виходить за межі проєкту`);
    return null;
  }
  let stat = fs.existsSync(target) ? fs.statSync(target) : null;
  if (stat?.isFile() && pathPart.endsWith('/')) stat = null; // сервер віддає 404 для файла з кінцевою косою рискою
  if (stat?.isDirectory()) {
    target = path.join(target, 'index.html');
    stat = fs.existsSync(target) ? fs.statSync(target) : null;
  }
  if (!stat) {
    report('links', file, `файл посилання «${value}» не знайдено`);
    return null;
  }
  // Порожній #top веде на початок сторінки лише в навігаційних HTML-посиланнях; SVG потребує справжнього id.
  const topNav = fragment === 'top' && /^<(?:a|area) /.test(ref.source);
  if (fragment && !topNav && /\.(?:html?|svg)$/i.test(target) && !idsOf(target).has(fragment)) {
    report('links', file, `у «${value}» немає цілі фрагмента «${fragment}»`);
    return null;
  }
  return target;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Початкові теги, що за правилами HTML неявно закривають відкритий <p>.
const P_CLOSERS = new Set(['address', 'article', 'aside', 'blockquote', 'details', 'div', 'dl', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'main', 'menu', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);

// Діапазони тексту репліок: вміст елементів з атрибутом data-replica.
function replicaRanges(text) {
  const { masked } = mask(text);
  const ranges = [];
  for (const tag of tags(masked)) {
    if (!tag.attrs.has('data-replica')) continue;
    const re = new RegExp(`<(/?)([a-zA-Z][\\w:-]*)(${TAG_ATTRS})>`, 'g');
    re.lastIndex = tag.end;
    let depth = 1;
    const stack = [];
    let m;
    while ((m = re.exec(masked))) {
      const name = m[2].toLowerCase();
      if (VOID.has(name)) continue;
      if (tag.name === 'p' && !m[1] && P_CLOSERS.has(name)) { ranges.push([tag.end, m.index]); break; }
      if (tag.name === 'p') {
        // Кінцевий тег чужого елемента без відповідного початку неявно закриває абзац.
        if (m[1]) {
          if (name === 'p' && !stack.length) { ranges.push([tag.end, m.index]); break; }
          const at = stack.lastIndexOf(name);
          if (at < 0) { ranges.push([tag.end, m.index]); break; }
          stack.length = at;
        } else stack.push(name);
        continue;
      }
      if (name !== tag.name) continue;
      depth += m[1] ? -1 : 1;
      if (depth === 0) { ranges.push([tag.end, m.index]); break; }
    }
  }
  return ranges;
}

// Стирає лише текстові вузли: теги з атрибутами, коментарі та вміст script/style лишаються.
function blankText(fragment) {
  const keep = new RegExp(`<!--[\\s\\S]*?-->|<(script|style)\\b(?:${TAG_ATTRS})>[\\s\\S]*?<\\/\\1\\s*>|<\\/?[a-zA-Z][\\w:-]*(?:${TAG_ATTRS})>`, 'gi');
  let out = '';
  let last = 0;
  for (const m of fragment.matchAll(keep)) {
    out += blank(fragment.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + blank(fragment.slice(last));
}

function main() {
  const files = listHtml(root);
  const mapFile = path.join(root, 'index.html');
  const chapterFiles = new Set();
  // Мапа й зразок завжди поза винятком, навіть якщо посилання з номером хибно веде на них.
  const PROTECTED = new Set([mapFile, path.join(root, 'template.html')]);

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const ref of collectRefs(text)) checkRef(file, ref);
    // <base href> змінює ціль відносних посилань, а перевірка рахує їх від файла.
    for (const tag of tags(mask(text).masked)) {
      if (tag.name === 'base' && tag.attrs.has('href')) {
        report('links', file, 'елемент <base href> не підтримується: посилання мають бути відносно файла');
      }
    }
  }

  // Файли готових глав визначає позначене посилання мапи (ADR-0001).
  if (fs.existsSync(mapFile)) {
    const { masked } = mask(fs.readFileSync(mapFile, 'utf8'));
    const before = issues.length;
    for (const tag of tags(masked)) {
      if (tag.name === 'a' && /^[0-9]$/.test((tag.attrs.get('data-chapter') ?? '').trim()) && tag.attrs.has('href')) {
        const target = checkRef(mapFile, { value: tag.attrs.get('href'), source: 'посилання глави' });
        if (target && /\.html?$/i.test(target) && !PROTECTED.has(target)) chapterFiles.add(target);
      }
    }
    // Повторні помилки тих самих посилань вже зафіксовано вище.
    issues.splice(before);
  }

  if (nameLower) {
    for (const file of files) {
      let text = fs.readFileSync(file, 'utf8');
      if (chapterFiles.has(file)) {
        for (const [from, to] of replicaRanges(text).reverse()) {
          text = text.slice(0, from) + blankText(text.slice(from, to)) + text.slice(to);
        }
      }
      if (text.toLowerCase().includes(nameLower)) {
        report('name', file, chapterFiles.has(file)
          ? 'ім\'я читачки поза позначеним текстом репліки (data-replica)'
          : 'ім\'я читачки у файлі, де його не дозволено');
      }
    }
  }

  const groups = [
    ['urls', 'Зовнішні адреси та шляхи від кореня домену'],
    ['links', 'Локальні посилання та фрагменти'],
    ['name', 'Ім\'я читачки'],
  ];
  for (const { file, reason } of issues) console.error(redact(`ПОМИЛКА ${file}: ${reason}`));
  console.log(`Перевірено HTML-файлів: ${files.length}`);
  for (const [id, title] of groups) {
    if (id === 'name' && !nameLower) { console.log(`- ${title}: НЕ ПЕРЕВІРЕНО (змінна READER_NAME не задана)`); continue; }
    const count = issues.filter((i) => i.group === id).length;
    console.log(`- ${title}: ${count ? `порушень ${count}` : 'гаразд'}`);
  }
  if (issues.length) process.exit(1);
  if (!nameLower) {
    console.error('Перевірка неповна: задайте READER_NAME, щоб перевірити ім\'я читачки.');
    process.exit(2);
  }
}

main();
