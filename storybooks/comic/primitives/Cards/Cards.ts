import { escapeHtml } from "../html.ts";
import "./Cards.css";

export const HINTS = { higher: "більше", lower: "менше", got: "вгадала" } as const;
export type Hint = keyof typeof HINTS;

// Підказки різняться формою картки, знаком і словом, а не лише кольором.
const SHAPES: Record<Hint, string> = {
  higher: "M-42 0 V-84 L0 -112 L42 -84 V0 Z",
  lower: "M-42 -112 L0 -84 L42 -112 V0 H-42 Z",
  got: "M-42 -72 a42 42 0 0 1 84 0 V0 H-42 Z",
};
const SIGNS: Record<Hint, string> = {
  higher: `<path d="M0 -20 L18 8 H-18 Z" class="card-sign"/>`,
  lower: `<path d="M0 20 L18 -8 H-18 Z" class="card-sign"/>`,
  got: `<path d="M-18 0 l12 14 l24 -28" class="card-check"/>`,
};

/** Картка підказки, що стоїть на столі: низ картки на нулі, `scale` зменшує її. */
export function hintCardShape(kind: Hint, x = 0, y = 0, scale = 1, rotate = 0): string {
  return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})" class="hint-card" data-hint="${kind}">
    <path d="${SHAPES[kind]}" class="card-body line"/>
    <g transform="translate(0 -66)">${SIGNS[kind]}</g>
    <text x="0" y="-22" class="card-word">${HINTS[kind]}</text>
  </g>`;
}

/** Мала картка зі спробою й підказкою до неї: рядок у смужці підказок. */
const miniCard = (guess: number, kind: Hint, x: number, y: number) => `
  <g transform="translate(${x} ${y})" class="mini-card" data-hint="${kind}">
    <rect x="-30" y="-74" width="60" height="74" rx="${kind === "got" ? 28 : 8}" class="card-body line-thin"/>
    <text x="0" y="-46" class="mini-number">${guess}</text>
    <g transform="translate(0 -22) scale(.55)">${SIGNS[kind]}</g>
  </g>`;

const closedSecret = (x: number, y: number) => `
  <g transform="translate(${x} ${y})"><g class="secret-card" data-open="false">
    <rect x="-48" y="-124" width="96" height="124" rx="12" class="secret-back line"/>
    <rect x="-38" y="-114" width="76" height="104" rx="8" class="secret-inner"/>
    <text x="0" y="-60" class="secret-mark">?</text>
  </g></g>`;
const openSecret = (x: number, y: number, value: number) => `
  <g transform="translate(${x} ${y})"><g class="secret-card" data-open="true">
    <rect x="-48" y="-124" width="96" height="124" rx="12" class="secret-face line"/>
    <text x="0" y="-60" class="secret-number">${value}</text>
  </g></g>`;

const guessInner = (value: number) => `
    <rect x="-40" y="-100" width="80" height="100" rx="10" class="guess-face line"/>
    <text x="0" y="-50" class="guess-number">${value}</text>`;
const guessCard = (value: number, x: number, y: number) => `<g transform="translate(${x} ${y})" class="guess-card">${guessInner(value)}</g>`;

export type CardTableOptions = {
  /** Загадана картка: закрита («?») чи відкрита. */
  secret?: "closed" | "open";
  secretValue?: number;
  /** Назване зараз число (картка спроби). */
  guess?: number;
  /** Підказка, що лежить перед Котом. */
  hint?: Hint;
  /** Попередні спроби з підказками: смужка ліворуч. */
  strip?: { guess: number; hint: Hint }[];
  /** Віяло трьох карток підказок, що чекає на столі. */
  fan?: boolean;
};

export function cardTableLabel({ secret = "closed", secretValue = 7, guess, hint, strip = [], fan }: CardTableOptions): string {
  const parts = [secret === "open" ? `відкрита картка ${secretValue}` : "закрита картка із загаданим числом"];
  if (guess !== undefined) parts.push(`картка спроби ${guess}`);
  if (hint) parts.push(`${hint === "got" ? "результат" : "підказка"} «${HINTS[hint]}»`);
  if (strip.length) parts.push(`раніше: ${strip.map(({ guess: n, hint: h }) => `${n} — ${HINTS[h]}`).join(", ")}`);
  if (fan) parts.push("віяло з трьох карток: дві підказки й результат");
  return `Стіл Кота-ворожки: ${parts.join("; ")}`;
}

/** Стіл Кота-ворожки з картками. Картки стоять на столі, їхні стани — з розділу «Стіл і картки на малюнку» сценарію. */
export function cardTable(options: CardTableOptions = {}): string {
  const { secret = "closed", secretValue = 7, guess, hint, strip = [], fan = false } = options;
  const base = 250;
  const fanned = fan ? `<g class="hint-fan">${(["higher", "got", "lower"] as Hint[]).map((kind, i) => hintCardShape(kind, 560, base - 6, .62, (i - 1) * 16)).join("")}</g>` : "";
  return `
<figure class="card-table" data-secret="${secret}">
  <svg viewBox="0 0 640 320" role="img" aria-label="${escapeHtml(cardTableLabel(options))}">
    <ellipse cx="320" cy="312" rx="300" ry="10" class="table-ground"/>
    <rect x="70" y="276" width="26" height="36" class="table-leg line-thin"/>
    <rect x="544" y="276" width="26" height="36" class="table-leg line-thin"/>
    <path d="M70 208 H570 L618 262 H22 Z" class="table-top line"/>
    <rect x="22" y="262" width="596" height="24" rx="8" class="table-front line"/>
    <g class="table-strip">${strip.slice(-3).map(({ guess: n, hint: h }, i) => miniCard(n, h, 70 + i * 72, base - 4)).join("")}</g>
    ${guess === undefined ? "" : guessCard(guess, 196 + (strip.length ? 30 : 0), base)}
    ${secret === "open" ? openSecret(320, base, secretValue) : closedSecret(320, base)}
    ${hint ? hintCardShape(hint, 444, base, 1) : ""}
    ${fanned}
  </svg>
</figure>`;
}

/** Картка-відповідь «так» / «ні»: заокруглена зі знаком ✓ чи прямокутна зі знаком ✗, словом і формою, не лише кольором. */
export function answerCard(yes: boolean): string {
  return `
<svg class="answer-card" data-answer="${yes ? "yes" : "no"}" viewBox="0 0 150 70" role="img" aria-label="Відповідь: ${yes ? "так" : "ні"}">
  <rect x="4" y="4" width="142" height="62" rx="${yes ? 31 : 8}" class="answer-body"/>
  <path d="${yes ? "M24 36 l10 11 l18 -22" : "M26 24 l22 22 m0 -22 l-22 22"}" class="answer-mark"/>
  <text x="96" y="37" class="answer-word">${yes ? "так" : "ні"}</text>
</svg>`;
}

/** Дві картки-дії під питанням `if`: вибрана піднята й обведена, друга лежить. */
export function actionCards(chosen: "if" | "else" | null = null): string {
  const card = (x: number, text: string, picked: boolean) => `
    <g transform="translate(${x} ${picked ? 80 : 108})" class="action-card" data-chosen="${picked}">
      <rect x="0" y="0" width="150" height="64" rx="10" class="action-body line"/>
      ${picked ? `<rect x="-7" y="-7" width="164" height="78" rx="15" class="action-ring"/>` : ""}
      <text x="75" y="33" class="action-text">${escapeHtml(text)}</text>
    </g>`;
  const label = chosen === "if" ? "вибрана «Вгадала!»" : chosen === "else" ? "вибрана «Ще ні!»" : "жодну дію ще не вибрано";
  return `
<svg class="action-cards" viewBox="0 0 400 190" role="img" aria-label="Питання й дві картки-дії: «Вгадала!» і «Ще ні!»; ${label}">
  <circle cx="200" cy="36" r="28" class="ask-bubble line"/><text x="200" y="38" class="ask-mark">?</text>
  <path d="M184 62 L100 100 M216 62 L300 100" class="ask-line"/>
  ${card(20, "Вгадала!", chosen === "if")}${card(230, "Ще ні!", chosen === "else")}
</svg>`;
}

/** Двері «вихід» (крок 11): зачинені чи відчинені. */
export function exitDoor(open = false): string {
  return `
<svg class="exit-door" data-open="${open}" viewBox="0 0 160 190" role="img" aria-label="Двері «вихід», ${open ? "відчинені" : "зачинені"}">
  <rect x="20" y="20" width="110" height="156" rx="8" class="door-frame line"/>
  <rect x="30" y="30" width="90" height="146" class="door-hole"/>
  <path d="${open ? "M30 30 L62 42 V166 L30 176 Z" : "M30 30 H120 V176 H30 Z"}" class="door-leaf line-thin"/>
  ${open ? "" : `<circle cx="104" cy="104" r="6" class="door-knob"/>`}
  <rect x="38" y="2" width="76" height="26" rx="8" class="door-sign line-thin"/><text x="76" y="16" class="door-word">вихід</text>
  <path d="M144 112 h-22 m10 -10 l-10 10 l10 10" class="door-arrow"/>
</svg>`;
}

/** Стрілка по колу: «знову» (крок 11). */
export function loopArrow(): string {
  return `
<svg class="loop-arrow" viewBox="0 0 160 120" role="img" aria-label="Стрілка по колу: повторювати знову">
  <path d="M130 62 A52 42 0 1 1 100 24" class="loop-line"/>
  <path d="M84 24 l22 -2 l-6 22 Z" class="loop-head"/>
  <text x="80" y="66" class="loop-word">знову</text>
</svg>`;
}

/** Картка поточної спроби (кроки 10, 12): одна картка з числом. */
export function attemptCard(value: number): string {
  return `
<svg class="attempt-card" viewBox="0 0 120 130" role="img" aria-label="Спроба: ${value}">
  <g transform="translate(60 124)">${guessInner(value)}</g>
  <text x="60" y="14" class="attempt-label">спроба</text>
</svg>`;
}
