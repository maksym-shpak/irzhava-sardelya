/* Тексти й дані глави 1 зі сценарію docs/product/scenario-chapter-1.md. Нове пояснення пишіть тут, а не в розмітці. */
import type { AllowTask } from "../../blocks/AllowChange/AllowChange.ts";
import type { Beat } from "../../blocks/ComicPanel/ComicPanel.ts";
import type { Question } from "../../blocks/Guess/Guess.ts";
import { bowl } from "../../primitives/Bowl/Bowl.ts";
import { readySign } from "../../primitives/ReadySign/ReadySign.ts";

export const ALLOW: AllowTask = {
  goal: "Допоможи Крихті: візьми відкриту миску й перевір лист.",
  name: "candies",
  from: 3,
  to: 5,
  hint: "Натисни «Перевірити», і Папуга перевірить лист.",
  // Дослівний вивід rustc 1.100.1 для програми без mut.
  diagnostic: [
    "error[E0384]: cannot assign twice to immutable variable `candies`",
    " --> src/main.rs:4:5",
    "  |",
    "2 |     let candies = 3;",
    "  |         ------- first assignment to `candies`",
    "3 |     println!(\"Цукерок: {candies}\");",
    "4 |     candies = 5;",
    "  |     ^^^^^^^^^^^ cannot assign twice to immutable variable",
    "  |",
    "help: consider making this binding mutable",
    "  |",
    "2 |     let mut candies = 3;",
    "  |         +++",
    "",
    "error: aborting due to 1 previous error",
    "",
    "For more information about this error, try `rustc --explain E0384`."
  ],
  translation: [
    "Не можна присвоїти двічі: змінна candies незмінна.",
    "Четвертий рядок: тут candies хоче дістати нове значення 5.",
    "Перевірка зупинила запуск усієї програми, тож навіть перше число 3 не з'явилося.",
  ],
  advice: "Миска все ще запакована. Допиши mut після let і перевір ще раз.",
  praise: "Миска відкрита, лист чистий. Спершу 3, потім 5. Гарна робота, напарнице!",
  output: ["Цукерок: 3", "Цукерок: 5"],
};

export const WAKE_UP: Beat[] = [
  { scene: "room", cat: "sleepy", speaker: "narrator", text: "Удень Сарделя спить на дивані. Хр-р-р…" },
  { cat: "surprised", speaker: "cat", text: "Ой! Уже ніч? Напарнице, прокидайся! Нас чекає нова пошта." },
  { cat: "calm", speaker: "cat", text: "Пригадаймо главу 0. println! показує напис, cargo run запускає програму." },
  { speaker: "cat", text: "А Папуга-Компілятор перевіряє лист ще до запуску." },
  { cat: "happy", speaker: "cat", text: "Летімо на планету Мисок! Там уже чекає лист." },
  { scene: "space", speaker: "narrator", text: "Ракета мчить до планети Мисок." },
];

export const REMEMBER: Question = {
  question: "Пригадаймо главу 0. Що робить Папуга-Компілятор?",
  choices: [
    { id: "a", label: "Запускає програму", explain: "Здається, що перевіряльник і запускає. Але запускає cargo run, а Папуга лише перевіряє до запуску." },
    { id: "b", label: "Перевіряє лист ще до запуску", explain: "Так. Папуга читає весь лист до запуску й показує, де помилка." },
    { id: "c", label: "Показує напис на екрані", explain: "Здається, що Папуга ще й пише на екрані. Але напис показує println!." },
  ],
  correct: "b",
  screenTitle: "Запам'ятаймо:",
  screen: ["Папуга перевіряє. cargo run запускає. println! показує напис."],
};

export const LETTER = {
  from: "Крихти",
  text: "Дорога Сарделе! Я Крихта. Поклади в мою миску 3 цукерки. Потім зроби, щоб їх стало 5. А ще познач, коли все готово.",
};

export const BOWL: Beat[] = [
  { scene: "bowls", cat: "happy", chef: "calm", bowl: { value: 3 }, speaker: "narrator", text: "Ракета сідає на планеті Мисок. Тут повсюди миски й таблички." },
  { bowl: { value: 3, highlight: "value" }, speaker: "chef", text: "Привіт! Я Крихта. Це моя миска, у ній 3 цукерки. Число 3 — це значення." },
  { cat: "surprised", speaker: "cat", text: "А на мисці написано candies?" },
  { chef: "happy", speaker: "chef", text: "Так! Англійською candies — «цукерки». У коді імена пишемо англійською." },
  { chef: "calm", bowl: { value: 3, highlight: "name" }, speaker: "chef", text: "Посуд із підписом-іменем і значенням усередині — це змінна. Моя миска — перший приклад." },
  { cat: "proud", speaker: "cat", text: "Ага! Змінна — це підписаний посуд зі значенням. Перший приклад — миска candies. Запишемо її в код!" },
];

export const FIRST_LET: Question = {
  lead: { speaker: "cat", text: "Слово let каже: зроби змінну: дай посудові ім'я, поклади значення й запакуй. У println! ім'я в {} замінюється значенням." },
  question: "Ось запис для миски Крихти. Що з'явиться на екрані?",
  code: 'fn main() {\n    let candies = 3;\n    println!("Цукерок: {candies}");\n}',
  choices: [
    { id: "a", label: "Цукерок: candies", explain: "Здається, що все в лапках — просто текст. Але ім'я у фігурних дужках println! замінює значенням." },
    { id: "b", label: "Цукерок: 3", explain: "Так. let створив змінну candies зі значенням 3, а {candies} дістало це значення." },
    { id: "c", label: "Нічого", explain: "Здається, що let лише записує. Це правда, але наступний рядок із println! показує значення." },
  ],
  correct: "b",
  screen: ["Цукерок: 3"],
  after: "let створює змінну: даєш ім'я й перше значення. Миска candies запакована, у ній 3 цукерки.",
};

export const NEW_ORDER: Beat[] = [
  { scene: "bowls", cat: "calm", chef: "surprised", bowl: { value: 3, sealed: true }, speaker: "chef", text: "Ой! До мене йдуть гості. Треба, щоб цукерок стало 5!" },
  { cat: "worried", speaker: "cat", text: "Миска запакована. Як зробити, щоб у ній стало 5?" },
  { cat: "happy", parrot: "checking", speaker: "cat", text: "Знаю! Напишу просто candies = 5; — без let, бо миска вже є." },
  { cat: "calm", speaker: "cat", text: "Нове значення для змінної, яка вже є, — це присвоєння." },
  { chef: "calm", speaker: "chef", text: "Це не ще 5 зверху. Старе значення замінюється: має бути рівно 5." },
  { cat: "proud", speaker: "cat", text: "Зараз перевіримо, чи Папуга пропустить такий лист." },
];

export const NO_MUT: Question = {
  host: "parrot",
  question: "Папуга читає цей лист ще до запуску. Що буде?",
  code: 'fn main() {\n    let candies = 3;\n    println!("Цукерок: {candies}");\n    candies = 5;\n    println!("Цукерок: {candies}");\n}',
  choices: [
    { id: "a", label: "Екран покаже 3, потім 5", explain: "Здається, що рядки йдуть по черзі й змінюють миску. Але Папуга перевіряє весь лист до запуску, тож він не запуститься." },
    { id: "b", label: "Екран покаже 3, а далі буде помилка", explain: "Здається, що помилка з'явиться лише на своєму рядку. Але перевірка зупиняє запуск, тож навіть «Цукерок: 3» не з'явиться." },
    { id: "c", label: "Папуга зупинить запуск, екран порожній", explain: "Так. Без mut миска запакована: міняти в ній не можна. Тому Папуга зупиняє запуск ще до першого рядка." },
  ],
  correct: "c",
  screen: [],
  picture: (answered) => bowl({ value: 3, sealed: true, state: answered ? "stale" : "plain" }),
  error: {
    diagnostic: ALLOW.diagnostic,
    translation: ALLOW.translation,
    advice: "Миска запакована. Напиши mut після let — тоді вийде відкрита, і її можна змінювати.",
  },
  after: "Папуга сам нічого не виправляє: він показує місце й підказує, а виправляєш ти.",
};

/** Крок 9, гілка А: читачка сама перевірила програму з mut. */
export const CHANGED_SOLVED: Beat[] = [
  { scene: "bowls", cat: "proud", chef: "happy", parrot: "approves", bowl: { value: 5, before: 3, state: "updated" }, speaker: "chef", text: "Бачу 5! Було 3 цукерки, а тепер 5. Ти допомогла, напарнице!" },
];
/** Крок 9, гілка Б: читачка пішла далі після помилки. */
export const CHANGED_SHOWN: Beat[] = [
  { scene: "bowls", cat: "proud", chef: "happy", parrot: "approves", bowl: { value: 5, before: 3, state: "updated" }, speaker: "parrot", text: "Ось виправлений лист. Слово mut після let робить миску відкритою." },
  { speaker: "chef", text: "З таким листом було 3 цукерки, а стало 5!" },
];
export const CHANGED_END: Beat[] = [
  { speaker: "cat", text: "Було 3, стало 5. Не 8, а рівно 5!" },
  { speaker: "parrot", text: "Усе зійшлося: спершу 3, потім 5. Із mut змінювати можна." },
];

export const CHANGED_CODE = 'fn main() {\n    let mut candies = 3;\n    println!("Цукерок: {candies}");\n    candies = 5;\n    println!("Цукерок: {candies}");\n}';

export const TWO_KINDS: Beat[] = [
  { scene: "bowls", cat: "calm", chef: "calm", parrot: "calm", bowl: { value: 5, sealed: true }, ready: "no", speaker: "chef", text: "У моєму ресторані для кожного замовлення є миска й тарілка. Допоможи позначити, чи все готово!" },
  { cat: "surprised", speaker: "cat", text: "У мисці я нарахувала п'ять цукерок. А навіщо тарілка?" },
  { speaker: "chef", text: "На ній лежить одна картка — «так» або «ні». Для різних видів значень у нас різний посуд!" },
  { cat: "happy", speaker: "cat", text: "Вид значення називається типом! У мисці — ціле число, на тарілці — відповідь «так чи ні»." },
  { speaker: "parrot", text: "Я впізнаю тип за значенням. Бачу 5 — ціле число. Бачу false — «ні». А true означає «так»." },
];

const READY_START = 'fn main() {\n    let candies = 5;\n    let mut ready = false;\n    println!("Цукерок: {candies}, готово: {ready}");\n}';

/** Код кроку 10 з підписами над рядками. */
export const LABELLED: { label?: string; code: string }[] = [
  { code: "fn main() {" },
  { label: "ціле число", code: "    let candies = 5;" },
  { label: "так чи ні", code: "    let mut ready = false;" },
  { code: '    println!("Цукерок: {candies}, готово: {ready}");' },
  { code: "}" },
];

export const MARK_READY: Question = {
  question: "Крихта записав let mut ready = false;. Яким рядком показати, що замовлення готове?",
  code: READY_START,
  choices: [
    { id: "a", label: "ready = 7;", explain: "Здається, що mut дозволяє будь-яке нове значення. Але сім — ціле число, для нього підходить миска. Тарілка готовності приймає лише логічне значення, тож Папуга зупинить запуск." },
    { id: "b", label: 'ready = "так";', explain: "Це схоже на правду, але слово в лапках — текст. У Rust логічну відповідь «так» записують як true." },
    { id: "c", label: "ready = true;", explain: "Так. false і true мають один тип, тому з mut можна замінити картку на тій самій тарілці." },
  ],
  correct: "c",
  picture: (answered) => bowl({ value: 5, sealed: true }) + readySign(answered ? "yes" : "no"),
  program: READY_START.replace(/\n}$/, '\n    ready = true;\n    println!("Цукерок: {candies}, готово: {ready}");\n}'),
  screen: ["Цукерок: 5, готово: false", "Цукерок: 5, готово: true"],
  after: "mut дозволяє замінити значення іншим того самого типу. Форма посуду, а з нею й тип, лишається сталою. Миска candies без mut запакована, тож у ній лишилося 5.",
};

export const REVIEW = [
  "let створює змінну: підписаний посуд з іменем і першим значенням.",
  "mut дозволяє замінити значення іншим того самого типу. Форма посуду не змінюється.",
  "У кожного значення є тип: для цілого числа — миска, для «так чи ні» — тарілка.",
];

export const RESULT = "Крихта дістав замовлення: у запакованій мисці 5 цукерок, а на тарілці ready лежить картка «так».";
export const DELIVERED = "Замовлення доставлено, напарнице! На тарілці картка змінилась, а тип і форма посуду — ні. Тепер сплю під ковдрою. Добраніч!";
