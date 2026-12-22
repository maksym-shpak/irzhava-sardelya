// Групи й значення беруться з самого tokens.css, тому сторінки не розходяться з файлом.
import css from "../../tokens/tokens.css?raw";

export type Color = { name: string; value: string };
export type Group = { title: string; note: string; names: string[] };

const DECLARATION = /^\s*(--color-[a-z0-9-]+)\s*:\s*([^;]+);/;
function declarations(block: string): Map<string, string> {
  return new Map(block.split("\n").flatMap((line) => {
    const match = DECLARATION.exec(line);
    return match ? [[match[1]!, match[2]!] as const] : [];
  }));
}

function groups(block: string): Group[] {
  const result: Group[] = [];
  let current: Group | null = null;
  for (const line of block.split("\n")) {
    const header = /\/\*\s*@group\s+([^:]+):\s*(.+?)\.?\s*\*\//.exec(line);
    if (header) {
      current = { title: header[1]!, note: header[2]!, names: [] };
      result.push(current);
      continue;
    }
    if (!line.trim()) { current = null; continue; }
    const match = DECLARATION.exec(line);
    if (match && current) current.names.push(match[1]!);
  }
  return result;
}

export const VALUES = declarations(css);
export const GROUPS: Group[] = groups(css.replace(/\r/g, ""));

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(color.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Контраст за WCAG 2; `null`, якщо якогось кольору немає. */
export function contrast(foreground: string, background: string): number | null {
  const [a, b] = [VALUES.get(foreground), VALUES.get(background)];
  if (!a || !b) return null;
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** [колір, тло, поріг]: тексту потрібно 4,5:1, рамкам фокуса й фігурам — 3:1. */
export const PAIRS: [string, string, number][] = ([
  ["on-space", "space", 4.5], ["on-space", "space-deep", 4.5],
  ["ink", "paper", 4.5], ["ink", "paper-shade", 4.5], ["ink-muted", "paper", 4.5], ["ink-muted", "paper-shade", 4.5],
  ["on-action", "action", 4.5], ["on-action-alt", "action-alt", 4.5], ["link", "paper", 4.5],
  ["ok", "ok-bg", 4.5], ["oops", "oops-bg", 4.5], ["ok", "paper", 4.5], ["oops", "paper", 4.5],
  ["code-text", "code-bg", 4.5], ["code-word", "code-bg", 4.5], ["code-string", "code-bg", 4.5],
  ["ink", "voice-cat", 4.5], ["ink", "voice-parrot", 4.5], ["ink", "voice-chef", 4.5], ["ink", "voice-oracle", 4.5],
  ["focus", "space", 3], ["focus", "paper", 3],
] as [string, string, number][]).map(([f, b, needed]) => [`--color-${f}`, `--color-${b}`, needed]);
