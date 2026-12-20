import { escapeHtml } from "../html.ts";
import "./Bowl.css";

export type BowlOptions = {
  /** Скільки цукерок у мисці. */
  value: number;
  /** Запакована миска: змінна без `mut`. */
  sealed?: boolean;
  /** Ім'я змінної на табличці. */
  name?: string;
  /** `stale` — запис не оновлено, `updated` — нове значення записано. */
  state?: "plain" | "stale" | "updated";
  /** Попереднє значення: закреслений малий лічильник поряд. */
  before?: number;
  /** Що зараз пояснюють: лічильник (значення) чи табличку (ім'я). */
  highlight?: "value" | "name";
};

const counter = (value: number) => `<circle cx="160" cy="76" r="58" class="bowl-counter line"/><text x="160" y="78" class="bowl-digit">${value}</text>`;

const BADGES = {
  plain: "",
  stale: `<g class="bowl-badge"><circle cx="220" cy="36" r="24" class="f-oops line"/><path d="M220 22 v18 M220 50 v1" class="mark-oops"/></g>`,
  updated: `<g class="bowl-badge"><circle cx="220" cy="36" r="24" class="f-ok line"/><path d="M208 37 l9 10 l16 -19" class="mark-ok"/></g>`,
};

/** Підпис під мискою. Він звичайний текст, а не частина малюнка, тож не дрібнішає разом із ним. */
export function bowlCaption({ value, state = "plain", before, sealed }: BowlOptions): string {
  if (before !== undefined) return `було ${before}, стало ${value}`;
  if (state === "stale") return `у мисці: ${value}, не змінилось`;
  return sealed ? `у мисці: ${value}, запаковано` : `у мисці: ${value}`;
}

const WRAPPERS = ["a", "b", "c"];
/** Цукерки видно поштучно, щоб їх можна було порахувати. */
function candies(count: number): string {
  const step = 40;
  return Array.from({ length: count }, (_, i) => {
    const x = 160 + (i - (count - 1) / 2) * step;
    const y = i % 2 ? 150 : 160;
    return `<g transform="translate(${x} ${y})" class="bowl-candy bowl-candy-${WRAPPERS[i % 3]}"><path d="M-14 0 l-11 -9 v18 Z M14 0 l11 -9 v18 Z"/><ellipse rx="18" ry="15"/></g>`;
  }).join("");
}

// Прозора кришка з бантиком і замочком: вміст видно, а змінити не можна.
const LID = `<g class="bowl-lid"><path d="M36 180 C44 134 98 128 160 128 C222 128 276 134 284 180 Z" class="bowl-dome line"/><path d="M160 130 l-24 -12 v22 Z M160 130 l24 -12 v22 Z" class="bowl-bow line"/><circle cx="270" cy="140" r="22" class="bowl-lock line"/><path d="M262 140 v-5 a8 8 0 0 1 16 0 v5" class="bowl-shackle"/><rect x="259" y="139" width="22" height="15" rx="3" class="bowl-shackle-body"/></g>`;

/** Миска-змінна: табличка з іменем, число над нею і цукерки всередині. Без `mut` миска запакована. */
export function bowl(options: BowlOptions): string {
  const { value, name = "candies", state = "plain", before, highlight, sealed = false } = options;
  const caption = bowlCaption(options);
  const old = before === undefined ? "" : `
    <g class="bowl-before"><circle cx="46" cy="76" r="34" class="bowl-counter line"/><text x="46" y="78" class="bowl-digit small">${before}</text><path d="M22 100 L70 52" class="bowl-cross"/></g>
    <path d="M84 76 h12 m-8 -9 l9 9 l-9 9" class="bowl-arrow"/>`;
  const ring = highlight === "value" ? `<circle cx="160" cy="76" r="70" class="bowl-ring"/>`
    : highlight === "name" ? `<rect x="80" y="220" width="160" height="62" rx="20" class="bowl-ring"/>` : "";
  return `
<figure class="bowl" data-state="${state}">
  <svg viewBox="0 0 320 320" role="img" aria-label="Миска ${escapeHtml(name)}, ${escapeHtml(caption)}">
    <ellipse cx="160" cy="304" rx="140" ry="12" class="bowl-ground"/>
    <path d="M160 134 v34" class="bowl-stem"/>
    ${old}
    ${counter(value)}
    ${BADGES[state]}
    ${candies(value)}
    ${sealed ? LID : ""}
    <path d="M32 188 H288 C284 262 242 300 160 300 C78 300 36 262 32 188 Z" class="bowl-body line"/>
    <rect x="22" y="176" width="276" height="24" rx="12" class="bowl-rim line"/>
    <rect x="90" y="230" width="140" height="42" rx="10" class="bowl-plate line"/>
    <text x="160" y="252" class="bowl-name">${escapeHtml(name)}</text>
    ${ring}
  </svg>
  <figcaption>${escapeHtml(caption)}</figcaption>
</figure>`;
}
