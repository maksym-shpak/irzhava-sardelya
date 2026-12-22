// Тексти глави 2 «Кіт-ворожка» дослівно зі сценарію (docs/product/scenario-chapter-2.md).
import type { ExitTask } from "../../blocks/AddExit/AddExit.ts";
import type { NameTask } from "../../blocks/NameNumber/NameNumber.ts";

/** Крок 5. Вправа: назви число. */
export const NAME: NameTask = {
  goal: "Назви число, напарнице. Кіт покаже підказку.",
  idle: "Обери число — Кіт покаже підказку.",
  secret: 7,
  numbers: [5, 7, 9],
  replies: {
    5: "Ти назвала 5. Підказка: «більше». Назви число більше за 5.",
    7: "Ти назвала 7. Вгадала! Загадане число — 7.",
    9: "Ти назвала 9. Підказка: «менше». Назви число менше за 9.",
  },
};

/** Крок 12. Вправа «Додай вихід». Вивід без break — справжній початок виводу, який не завершується (rustc 1.100.1). */
export const EXIT: ExitTask = {
  goal: "Підготовлені спроби: 5, 6, 7. Додай вихід із циклу й перевір лист.",
  hint: "Натисни «Перевірити», і Папуга перевірить лист.",
  output: ["Guess: 5", "Більше!", "Guess: 6", "Більше!", "Guess: 7", "Вгадала!"],
  loopOutput: ["Guess: 5", "Більше!", "Guess: 6", "Більше!", "Guess: 7", "Вгадала!", "Guess: 7", "Вгадала!"],
  cut: "Показано лише початок: програма не завершується. Далі без кінця повторюється «Guess: 7» і «Вгадала!».",
  advice: "Лист чистий, але виходу з циклу в ньому немає. Допиши break після «Вгадала!» і перевір ще раз.",
  praise: "Спроби 5, 6, 7. Збіг один раз, і цикл вийшов. Гарна робота, напарнице!",
};

// Решту тексту глави 2 дослівно зі сценарію. Коду немає в репліках: слова в коді пишуться без лапок-ґравісів.
import type { Beat } from "../../blocks/ComicPanel/ComicPanel.ts";
import type { Question } from "../../blocks/Guess/Guess.ts";
import type { CardTableOptions } from "../../primitives/Cards/Cards.ts";
import { readySign } from "../../primitives/ReadySign/ReadySign.ts";

export const WAKE_UP: Beat[] = [
  { scene: "room", cat: "sleepy", speaker: "narrator", text: "Сарделя дрімає на дивані. Хр-р-р…" },
  { cat: "surprised", speaker: "cat", text: "Ой, знову ніч! Напарнице, прокидайся: прийшла нова пошта." },
  { cat: "calm", speaker: "cat", text: "Пригадаймо: Папуга-Компілятор перевіряє лист до запуску, а let створює змінну зі значенням." },
  { scene: "space", speaker: "narrator", text: "Ракета мчить далі, на планету зі столом." },
  { scene: "planet", cat: "happy", speaker: "cat", text: "Там нас уже хтось чекає!" },
];

export const REMEMBER: Question = {
  host: "parrot",
  question: "На тарілці ready лежить булева картка «ні». Що покаже програма?",
  code: 'fn main() {\n    let ready = false;\n    println!("Ready: {ready}");\n}',
  choices: [
    { id: "a", label: "Ready: ні", explain: "Здається, що комп'ютер пише так, як ми кажемо. Але в Rust відповідь «ні» записують словом false." },
    { id: "b", label: "Ready: false", explain: "Так. ready — відповідь «так чи ні»: або true, або false. Тут false." },
    { id: "c", label: "Ready: 0", explain: "Здається, що «ні» — це нуль. Але для відповіді «так чи ні» є свої слова: true і false." },
  ],
  correct: "b",
  screen: ["Ready: false"],
  after: "Відповідь «так чи ні» — це булевий тип, у Rust він називається bool. Далі нам знадобляться саме такі відповіді.",
  picture: () => readySign("no"),
};

export const LETTER = {
  from: "Кота-ворожки",
  text: "Привіт, напарнице! Я Кіт-ворожка. Я загадав число. Назви своє, а я підкажу: більше чи менше. Вгадаєш — побачиш результат. Заходь до столу!",
};

export const TABLE: Beat[] = [
  { scene: "planet", cat: "happy", oracle: "calm", table: { fan: true }, speaker: "narrator", text: "Посеред планети стоїть стіл. На ньому лежить закрита картка із загаданим числом." },
  { speaker: "oracle", text: "Мур-р. Я Кіт-ворожка. Я загадав число. Спробуй вгадати, а я підкажу." },
  { oracle: "divine", speaker: "oracle", text: "Підказки дві: «більше» і «менше». А «вгадала» — це вже результат. Обирай число на картках." },
  { speaker: "cat", text: "Спробуймо, напарнице! На картках числа 5, 7 і 9." },
];

const OPEN: CardTableOptions = { secret: "open", secretValue: 7, guess: 5 };

export const COMPARE: Beat[] = [
  { view: "table", scene: "planet", cat: "surprised", oracle: "divine", table: OPEN, speaker: "oracle", text: "Я не вгадую, а питаю: «Твоє число менше за моє?» Відповідь — «так» або «ні»." },
  { speaker: "cat", text: "Як на тарілці ready! Відповідь «так чи ні» — це true або false." },
  { oracle: "calm", speaker: "oracle", text: "Так. Таке питання про два числа — порівняння. Знак < — «менше», > — «більше», == — «те саме»." },
  { cat: "worried", speaker: "cat", text: "Чому два знаки рівності? Один = у нас уже був!" },
  { cat: "calm", speaker: "oracle", text: "Один = кладе значення в змінну. Два == питають: «чи вони однакові?» Відповідь — true або false." },
];

export const COMPARE_CODE = 'fn main() {\n    let secret = 7;\n    let guess = 5;\n    let smaller = guess < secret;\n    let bigger = guess > secret;\n    let same = guess == secret;\n    println!("smaller: {smaller}, bigger: {bigger}, same: {same}");\n}';
export const COMPARE_ROWS = [
  { label: "менше?", line: "guess < secret", yes: true },
  { label: "більше?", line: "guess > secret", yes: false },
  { label: "те саме?", line: "guess == secret", yes: false },
];
export const COMPARE_SCREEN = ["smaller: true, bigger: false, same: false"];

export const IF_ELSE: Beat[] = [
  { view: "table", scene: "planet", cat: "calm", oracle: "divine", table: OPEN, speaker: "oracle", text: "Спершу питання. Якщо відповідь «так», роблю одну дію. Інакше — другу. if — «якщо», else — «інакше»." },
  { speaker: "cat", text: "Питання після if — це умова. Вона дає «так» або «ні»." },
  { oracle: "calm", speaker: "oracle", text: "Умова guess == secret. «Так» — пишу «Вгадала!». «Ні» — пишу «Ще ні!». Рівно одна дія." },
  { cat: "happy", speaker: "cat", text: "Для 5 відповідь «ні», тож буде «Ще ні!». Зрозуміло, напарнице!" },
];
export const IF_ELSE_CODE = 'fn main() {\n    let secret = 7;\n    let guess = 5;\n    if guess == secret {\n        println!("Вгадала!");\n    } else {\n        println!("Ще ні!");\n    }\n}';
export const IF_ELSE_SCREEN = ["Ще ні!"];

export const ELSE_IF: Beat[] = [
  { view: "table", scene: "planet", cat: "surprised", oracle: "calm", table: OPEN, speaker: "cat", text: "Але «ні» — це не лише «менше». Може бути й «більше»!" },
  { oracle: "divine", speaker: "oracle", text: "Тоді після першого «ні» питаю ще раз. else if — «а якщо». Так виходять дві підказки й результат." },
  { oracle: "calm", speaker: "oracle", text: "Змінюю лише рядок let guess. Дивись, що буде для 5, 9 і 7." },
  { cat: "calm", speaker: "cat", text: "Вгадала ти одразу чи ні — тут видно і підказки, і результат." },
];
export const THREE_CODE = (guess: number) => `fn main() {\n    let secret = 7;\n    let guess = ${guess};\n    if guess < secret {\n        println!("Більше!");\n    } else if guess > secret {\n        println!("Менше!");\n    } else {\n        println!("Вгадала!");\n    }\n}`;
export const THREE_ROWS = [
  { guess: 5, hint: "higher", screen: "Більше!" },
  { guess: 9, hint: "lower", screen: "Менше!" },
  { guess: 7, hint: "got", screen: "Вгадала!" },
] as const;

export const NUMBER_FOR_IF: Question = {
  host: "parrot",
  question: "Папуга читає цей лист ще до запуску. У if стоїть число 5 замість питання. Що буде?",
  code: 'fn main() {\n    let secret = 7;\n    let guess = 5;\n    if guess {\n        println!("Більше!");\n    } else if guess > secret {\n        println!("Менше!");\n    }\n}',
  choices: [
    { id: "a", label: "Число не нуль, тож це «так»: екран покаже Більше!", explain: "Здається, що ненульове число означає «так». У деяких мовах так і є. Але Rust хоче «так чи ні», а число не підходить." },
    { id: "b", label: "Rust сам порівняє 5 із загадкою", explain: "Здається, що if guess — це «чи вгадала?». Але Rust сам не порівнює: порівняння треба написати, як guess < secret." },
    { id: "c", label: "Папуга зупинить запуск: умові потрібна відповідь «так чи ні»", explain: "Так. Умова — це відповідь true або false. Число 5 такою відповіддю не є, тож Папуга зупиняє запуск." },
  ],
  correct: "c",
  screen: [],
  // Дослівний вивід rustc 1.100.1.
  error: {
    diagnostic: [
      "error[E0308]: mismatched types",
      " --> src/main.rs:4:8",
      "  |",
      "4 |     if guess {",
      "  |        ^^^^^ expected `bool`, found integer",
      "",
      "error: aborting due to 1 previous error",
      "",
      "For more information about this error, try `rustc --explain E0308`.",
    ],
    translation: [
      "Типи не збіглися: очікувалось «так чи ні» (bool), а знайдено ціле число.",
      "Четвертий рядок: після if стоїть guess, а це число 5.",
      "Перевірка зупинила запуск, тож на екрані нічого немає.",
    ],
    advice: "Умові потрібна відповідь «так чи ні». Постав питання про число, наприклад guess < secret.",
  },
  after: "Після if стоїть питання з відповіддю «так чи ні», а не просто число.",
};

export const ONE_TRY: Beat[] = [
  { view: "table", scene: "planet", cat: "happy", oracle: "calm", parrot: "calm", table: { secret: "open", secretValue: 7, guess: 5 }, speaker: "oracle", text: "Програма з кроку 8 дала одну підказку й закінчилась. Тож у неї була одна спроба." },
  { speaker: "cat", text: "Хочу більше! Нехай спроба змінюється: 5, потім 6, потім 7." },
  { oracle: "divine", speaker: "oracle", text: "guess = guess + 1; — візьми стару спробу, додай 1 й поклади назад. + значить «додати»." },
];
export const ONE_TRY_CODE = 'fn main() {\n    let mut guess = 5;\n    println!("Guess: {guess}");\n    guess = guess + 1;\n    println!("Guess: {guess}");\n}';
export const ONE_TRY_SCREEN = ["Guess: 5", "Guess: 6"];

export const LOOP: Beat[] = [
  { view: "table", scene: "planet", cat: "worried", oracle: "divine", table: { secret: "open", secretValue: 7, guess: 7, hint: "got" }, parrot: "hidden", speaker: "oracle", text: "Щоб спроби йшли знову й знову, потрібен цикл. Слово loop значить «повторюй»." },
  { speaker: "cat", text: "А коли він зупиниться? Не хочу крутитися вічно!" },
  { cat: "calm", oracle: "calm", speaker: "oracle", text: "Зупиняє лише break — «вийди з циклу». Без нього loop повторює, доки програму не вимкнуть." },
  { oracle: "happy", speaker: "oracle", text: "Тут спроба 7 збіглася, і break одразу виходить." },
];
export const LOOP_CODE = 'fn main() {\n    let secret = 7;\n    let guess = 7;\n    loop {\n        println!("Guess: {guess}");\n        if guess == secret {\n            println!("Вгадала!");\n            break;\n        }\n    }\n}';
export const LOOP_SCREEN = ["Guess: 7", "Вгадала!"];

const END_TABLE: CardTableOptions = { secret: "open", secretValue: 7, guess: 7, hint: "got", strip: [{ guess: 5, hint: "higher" }, { guess: 6, hint: "higher" }] };
/** Крок 13, гілка А: читачка сама перевірила програму з break. */
export const STOPPED_SOLVED: Beat[] = [
  { view: "table", scene: "planet", cat: "proud", oracle: "happy", parrot: "approves", table: END_TABLE, speaker: "oracle", text: "Ти додала break, і цикл вийшов сам! Дякую, напарнице!" },
];
/** Крок 13, гілка Б: читачка пішла далі, не перевіривши програму з break. */
export const STOPPED_SHOWN: Beat[] = [
  { view: "table", scene: "planet", cat: "proud", oracle: "happy", parrot: "approves", table: END_TABLE, speaker: "parrot", text: "Ось виправлений лист. Слово break після «Вгадала!» виводить із циклу." },
  { speaker: "oracle", text: "З таким листом спроби йдуть 5, 6, 7, а потім усе зупиняється!" },
];
export const STOPPED_END: Beat[] = [
  { speaker: "cat", text: "Спроби 5, 6, 7 — і кінець. Підказка показувала шлях, а break — вихід." },
  { speaker: "parrot", text: "Усе зійшлося: умова вибирає підказку, а break зупиняє цикл." },
];
export const STOPPED_CODE = 'fn main() {\n    let secret = 7;\n    let mut guess = 5;\n    loop {\n        println!("Guess: {guess}");\n        if guess < secret {\n            println!("Більше!");\n            guess = guess + 1;\n        } else {\n            println!("Вгадала!");\n            break;\n        }\n    }\n}';

export const REVIEW = [
  "Умова — це питання з відповіддю «так чи ні». if вибирає одну дію, else — другу, else if — наступне питання.",
  "<, > і == порівнюють числа й дають true чи false. Один = лише кладе значення.",
  "loop повторює спроби, доки break не виведе з циклу.",
];

export const RESULT = "Кіт-ворожка відкрив загадане число: 7. Поруч лежить картка «вгадала».";
export const FINISHED = "Число вгадано, напарнице! Умова вибрала підказку, цикл дав спроби. Тепер сплю під ковдрою. Добраніч!";
