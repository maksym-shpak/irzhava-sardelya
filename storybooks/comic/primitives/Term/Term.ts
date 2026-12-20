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
  value: {
    word: "значення",
    text: "Число чи інша відповідь, яку програма запам'ятала. Наприклад, 3 цукерки.",
    picture: () => icon(`<circle cx="50" cy="50" r="40"/><path d="M38 34q24 -10 20 8q-4 8 -12 8q20 0 14 16q-8 14 -24 4" fill="none"/>`),
  },
  variable: {
    word: "змінна",
    text: "Підписана миска, у якій лежить значення. Ім'я — на табличці.",
    picture: () => icon(`<circle cx="50" cy="24" r="18"/><path d="M10 50h80q-4 40 -40 40T10 50Z"/><path d="M32 62h36v14H32Z"/>`),
  },
  let: {
    word: "let",
    text: "Слово, яке створює змінну: даєш ім'я й перше значення.",
    picture: () => icon(`<path d="M14 56h72q-4 34 -36 34T14 56ZM50 8v32M34 24h32"/>`),
  },
  assign: {
    word: "присвоєння",
    text: "Нове значення для миски, яка вже є. Пишеться без let.",
    picture: () => icon(`<circle cx="24" cy="50" r="18"/><path d="M10 66L38 34M46 50h12M52 42l8 8l-8 8"/><circle cx="78" cy="50" r="18"/>`),
  },
  mut: {
    word: "mut",
    text: "Слово-дозвіл: з ним миска відкрита, і її можна змінювати. Без нього — запакована.",
    picture: () => icon(`<rect x="22" y="46" width="48" height="40" rx="8"/><path d="M34 46V30q0 -18 18 -18t18 14M46 60v12"/>`),
  },
  type: {
    word: "тип",
    text: "Вид значення: число й відповідь «так чи ні» — різні типи.",
    picture: () => icon(`<rect x="10" y="20" width="36" height="60" rx="4"/><circle cx="72" cy="50" r="24"/><path d="M28 34v32M62 50l8 8l14 -16" fill="none"/>`),
  },
  integer: {
    word: "ціле число",
    text: "Число без дробів: 3, 5, 12. У Rust такий тип пишуть i32.",
    picture: () => icon(`<path d="M8 30q18 -16 34 0q-16 16 -34 0ZM50 30q18 -16 34 0q-16 16 -34 0ZM8 58q18 -16 34 0q-16 16 -34 0ZM50 58q18 -16 34 0q-16 16 -34 0ZM29 82q18 -16 34 0q-16 16 -34 0Z"/>`),
  },
  boolean: {
    word: "логічне значення («так чи ні»)",
    text: "Лише true («так») або false («ні»). У Rust такий тип пишуть bool.",
    picture: () => icon(`<rect x="8" y="30" width="84" height="40" rx="20"/><circle cx="68" cy="50" r="14"/><path d="M26 50l6 6l10 -12" fill="none"/>`),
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
