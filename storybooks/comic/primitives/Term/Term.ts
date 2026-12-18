import { parrotSvg } from "../Parrot/Parrot.ts";
import { escapeHtml } from "../html.ts";
import "./Term.css";

const icon = (paths: string) => `<svg class="term-icon" viewBox="0 0 100 100" aria-hidden="true">${paths}</svg>`;

/** Слова словничка: пояснення простими словами й картинка. */
export const TERMS = {
  program: {
    word: "програма",
    text: "Список того, що комп'ютеру треба зробити. Як рецепт: крок за кроком.",
    picture: () => icon(`<rect x="22" y="10" width="56" height="80" rx="8"/><path d="M34 32h32M34 50h32M34 68h20"/>`),
  },
  compiler: {
    word: "компілятор",
    text: "Перевіряльник. Він читає програму перед запуском і каже, де помилка. У нас це Папуга.",
    picture: () => parrotSvg("checking"),
  },
  terminal: {
    word: "термінал",
    text: "Віконце, де комп'ютеру пишуть команди, а він відповідає.",
    picture: () => icon(`<rect x="8" y="16" width="84" height="68" rx="10"/><path d="M22 36l16 14l-16 14M46 66h26"/>`),
  },
  cargo: {
    word: "Cargo",
    text: "Помічник-вантажник. Одна команда — і він готує програму та запускає її.",
    picture: () => icon(`<path d="M50 10l38 20v42L50 92L12 72V30ZM12 30l38 20l38-20M50 50v42"/>`),
  },
  macro: {
    word: "макрос",
    text: "Коротка чарівна команда. Її видно за знаком оклику: println!",
    picture: () => icon(`<path d="M50 8l12 27l30 3l-23 20l7 30l-26-16l-26 16l7-30L8 38l30-3Z"/>`),
  },
} as const;
export type TermId = keyof typeof TERMS;

let instances = 0;

/** Escape закриває картку, навіть якщо фокус уже вийшов за її межі: тоді фокус усе одно повертається до слова. */
let escapedCard: string | null = null;
if (typeof document !== "undefined") {
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = document.querySelector(".term-card:popover-open");
    escapedCard = open ? open.id : null;
    if (escapedCard) setTimeout(() => { escapedCard = null; }, 300);
  }, true);
  document.addEventListener("toggle", (e) => {
    const card = e.target as HTMLElement;
    if ((e as ToggleEvent).newState !== "closed" || !escapedCard || card.id !== escapedCard) return;
    escapedCard = null;
    document.querySelector<HTMLElement>(`.term[popovertarget="${card.id}"]`)?.focus({ preventScroll: true });
  }, true);
}

/** Слово в тексті, яке можна натиснути. Картка — вбудований `popover`: закривається клавішею Esc і дотиком поза нею. */
export function term(id: TermId, shown: string = TERMS[id].word): string {
  const { word, text, picture } = TERMS[id];
  const card = `term-${++instances}`;
  return `<button type="button" class="term" popovertarget="${card}">${escapeHtml(shown)}<span aria-hidden="true">?</span></button>` +
    `<span class="term-card" id="${card}" popover role="dialog" aria-label="Словничок: ${word}">${picture()}<b>${word}</b><span>${text}</span>` +
    `<button type="button" class="term-close" popovertarget="${card}" popovertargetaction="hide">Зрозуміло</button></span>`;
}
