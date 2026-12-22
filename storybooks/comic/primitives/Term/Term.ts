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
    text: "Підписаний посуд, у якому лежить значення: ім'я — на підписі, значення — всередині. Наприклад, миска candies із цукерками.",
    picture: () => icon(`<circle cx="50" cy="24" r="18"/><path d="M10 50h80q-4 40 -40 40T10 50Z"/><path d="M32 62h36v14H32Z"/>`),
  },
  let: {
    word: "let",
    text: "Слово, яке створює змінну: даєш ім'я й перше значення.",
    picture: () => icon(`<path d="M14 56h72q-4 34 -36 34T14 56ZM50 8v32M34 24h32"/>`),
  },
  assign: {
    word: "присвоєння",
    text: "Нове значення для змінної, яка вже створена: старе значення замінюється. Пишеться без let.",
    picture: () => icon(`<circle cx="24" cy="50" r="18"/><path d="M10 66L38 34M46 50h12M52 42l8 8l-8 8"/><circle cx="78" cy="50" r="18"/>`),
  },
  mut: {
    word: "mut",
    text: "Слово-дозвіл: з ним значення змінної можна замінити іншим того самого типу. Миска відкрита. Без нього — запакована.",
    picture: () => icon(`<rect x="22" y="46" width="48" height="40" rx="8"/><path d="M34 46V30q0 -18 18 -18t18 14M46 60v12"/>`),
  },
  type: {
    word: "тип",
    text: "Вид значення. Його видно за формою посуду: у мисці — число, на тарілці — відповідь «так чи ні».",
    picture: () => icon(`<path d="M8 46h38q-2 32 -19 32T8 46Z"/><ellipse cx="72" cy="62" rx="22" ry="10"/><ellipse cx="72" cy="60" rx="13" ry="5" fill="none"/>`),
  },
  integer: {
    word: "ціле число",
    text: "Число без дробової частини, як кількість цукерок у мисці: 3, 5, 12. У цьому прикладі Rust такий тип пишуть i32.",
    picture: () => icon(`<path d="M10 50h80q-4 40 -40 40T10 50Z"/><circle cx="34" cy="38" r="9"/><circle cx="50" cy="30" r="9"/><circle cx="66" cy="38" r="9"/>`),
  },
  boolean: {
    word: "логічне значення («так чи ні»)",
    text: "Відповідь «так чи ні»: на тарілці одна картка — true («так») або false («ні»). У Rust такий тип пишуть bool.",
    picture: () => icon(`<ellipse cx="50" cy="60" rx="42" ry="22"/><ellipse cx="50" cy="60" rx="30" ry="14" fill="none"/><rect x="36" y="48" width="28" height="20" rx="4"/><path d="M42 58l5 5l9 -10" fill="none"/>`),
  },
  compare: {
    word: "порівняння",
    text: "Питання про два числа: менше? більше? однакові? Пишеться знаками <, > і ==. Відповідь — «так» або «ні».",
    picture: () => icon(`<rect x="6" y="30" width="30" height="40" rx="6"/><rect x="64" y="30" width="30" height="40" rx="6"/><path d="M46 36l8 14l-8 14" fill="none"/>`),
  },
  condition: {
    word: "умова",
    text: "Питання з відповіддю «так чи ні», після якого програма вибирає дію.",
    picture: () => icon(`<circle cx="50" cy="24" r="18"/><path d="M42 20q8 -10 16 0q0 6 -8 8v4M50 38v2M40 42L22 62M60 42L78 62"/><rect x="6" y="62" width="34" height="26" rx="5"/><rect x="60" y="62" width="34" height="26" rx="5"/>`),
  },
  if: {
    word: "if",
    text: "Слово «якщо»: якщо відповідь «так», програма робить дію.",
    picture: () => icon(`<circle cx="50" cy="22" r="16"/><path d="M50 38v14"/><rect x="20" y="52" width="60" height="36" rx="6"/><path d="M34 70l10 10l20 -22" fill="none"/>`),
  },
  else: {
    word: "else",
    text: "Слово «інакше»: друга дія, коли відповідь «ні».",
    picture: () => icon(`<rect x="6" y="40" width="40" height="46" rx="6"/><rect x="54" y="40" width="40" height="46" rx="6"/><path d="M62 54l24 24M86 54l-24 24" fill="none"/>`),
  },
  elseif: {
    word: "else if",
    text: "«А якщо»: наступне питання після першого «ні».",
    picture: () => icon(`<circle cx="50" cy="16" r="12"/><path d="M50 28v10"/><circle cx="50" cy="50" r="12"/><path d="M50 62v10"/><rect x="26" y="72" width="48" height="20" rx="5"/>`),
  },
  loop: {
    word: "цикл",
    text: "Повторення дій. Слово loop значить «повторюй».",
    picture: () => icon(`<path d="M80 54A32 28 0 1 1 64 28" fill="none"/><path d="M52 22l18 -2l-4 18Z"/>`),
  },
  break: {
    word: "break",
    text: "Слово «вийди з циклу»: зупиняє повторення. Без нього loop не зупиниться сам.",
    picture: () => icon(`<rect x="18" y="10" width="46" height="80" rx="6"/><path d="M64 22L88 30V80L64 90"/><path d="M92 50H66m8 -8l-8 8l8 8" fill="none"/>`),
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
