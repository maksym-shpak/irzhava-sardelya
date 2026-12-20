#!/usr/bin/env node
// Лише вбудовані модулі Node; сторінки не виконуються — аналізується статичний текст.
// Коди завершення: 0 — обидві перевірки виконано без порушень; 1 — є порушення.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'storybook-static']);
const issues = [];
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

function main() {
  const files = listHtml(root);
  const mapFile = path.join(root, 'index.html');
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

  const groups = [
    ['urls', 'Зовнішні адреси та шляхи від кореня домену'],
    ['links', 'Локальні посилання та фрагменти'],
  ];
  for (const { file, reason } of issues) console.error(`ПОМИЛКА ${file}: ${reason}`);
  console.log(`Перевірено HTML-файлів: ${files.length}`);
  for (const [id, title] of groups) {
    const count = issues.filter((i) => i.group === id).length;
    console.log(`- ${title}: ${count ? `порушень ${count}` : 'гаразд'}`);
  }
  if (issues.length) process.exit(1);
}

main();
