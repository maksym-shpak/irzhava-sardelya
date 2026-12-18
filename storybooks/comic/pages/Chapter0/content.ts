/* Тексти й дані глави 0. Нове пояснення пишіть тут, а не в розмітці сторінки. */
import type { Task } from "../../blocks/CodeBuilder/CodeBuilder.ts";
import type { Beat } from "../../blocks/ComicPanel/ComicPanel.ts";
import type { Question } from "../../blocks/Guess/Guess.ts";

export const WAKE_UP: Beat[] = [
  { scene: "room", cat: "sleepy", speaker: "narrator", text: "Удень Сарделя спить на дивані. Хр-р-р…" },
  { cat: "surprised", speaker: "cat", text: "Ой! Уже ніч? Напарнице, прокидайся!" },
  { cat: "happy", speaker: "cat", text: "Ми з тобою — космічна пошта. Летімо!" },
  { scene: "space", speaker: "narrator", text: "Ракета мчить до планети 0. А там уже чекає лист." },
];

export const LETTER = {
  from: "планети 0",
  text: "Дорога Сарделе! Наш комп'ютер мовчить. Напиши йому лист, щоб він привітався!",
};

export const SCREEN_ORDER: Question = {
  question: "Ось лист для комп'ютера. Як гадаєш, що покаже екран?",
  code: `fn main() {\n    println!("Привіт, Сарделю!");\n    println!("Мяу!");\n}`,
  choices: [
    { id: "a", label: "Лише «Мяу!»", explain: "Здається, що другий рядок затирає перший. Але кожен println! пише з нового рядка, тож привітання лишається." },
    { id: "b", label: "«Привіт, Сарделю!», потім «Мяу!»", explain: "Комп'ютер іде по цих рядках зверху вниз, один за одним." },
    { id: "c", label: "«Мяу!», потім «Привіт, Сарделю!»", explain: "Здається, що комп'ютер читає з кінця. Але тут він починає з першого рядка." },
  ],
  correct: "b",
  screen: ["Привіт, Сарделю!", "Мяу!"],
  after: "fn main — звідси програма починається. println! — показує напис на екрані.",
};

export const MEET_PARROT: Beat[] = [
  { scene: "planet", cat: "calm", parrot: "calm", speaker: "parrot", text: "Вітаю, напарнице. Я Папуга-Компілятор." },
  { parrot: "checking", speaker: "parrot", text: "Перед запуском я перевіряю кожен лист." },
  { cat: "worried", speaker: "cat", text: "Ой… А раптом я десь помилилася?" },
  { cat: "happy", parrot: "approves", speaker: "parrot", text: "Тоді я покажу де, і ти виправиш." },
];

export const TYPO: Question = {
  question: "Сарделя поспішила. Подивись уважно: що зробить Папуга?",
  code: `fn main() {\n    println!("Привіт, Сарделю!");\n    printn!("Мяу!");\n}`,
  choices: [
    { id: "a", label: "Покаже перший рядок і зупиниться", explain: "Здається, що помилку помітять під час роботи. Але Папуга перевіряє весь лист ще до запуску." },
    { id: "b", label: "Не пропустить увесь лист і покаже помилку", explain: "У другому рядку бракує літери l: printn! замість println!. Такої команди Папуга не знає." },
    { id: "c", label: "Сам тихенько виправить", explain: "Здається, що комп'ютер і сам здогадається. Але Папуга лише показує помилку, а виправляєш ти." },
  ],
  correct: "b",
  // Скорочене справжнє повідомлення rustc: пораду println! каже вже Папуга, а не компілятор.
  screen: ["error: cannot find macro `printn` in this scope", " --> src/main.rs:3:5"],
  after: "Так пише справжній компілятор: англійською. «cannot find macro» означає «не знаходжу такої команди», а 3:5 — це третій рядок. Через помилку програма не запускається, тож жодного її повідомлення на екрані немає — навіть «Привіт, Сарделю!».",
};

export const FIX: Task = {
  goal: "Склади лист без помилок: спершу «Привіт, Сарделю!», потім «Мяу!».",
  blocks: [
    { id: "meow", code: `println!("Мяу!");`, output: "Мяу!" },
    { id: "typo", code: `printn!("Мяу!");`, error: "Стоп! Я не знаю команди «printn!». Для нового рядка тут потрібна «println!»." },
    { id: "hello", code: `println!("Привіт, Сарделю!");`, output: "Привіт, Сарделю!" },
  ],
  expected: ["Привіт, Сарделю!", "Мяу!"],
};

export const RUN: Question = {
  question: "Лист готовий! Яку команду написати, щоб запустити програму?",
  choices: [
    { id: "a", label: `println!("Запускай!")`, explain: "Це рядок усередині програми: він показує напис, але нічого не запускає." },
    { id: "b", label: "cargo run", explain: "cargo run готує програму й запускає її. Дорогою він сам кличе Папугу на перевірку." },
    { id: "c", label: "fn main", explain: "Це початок головної частини програми, а не команда запуску." },
  ],
  correct: "b",
  screen: ["$ cargo run", "Привіт, Сарделю!", "Мяу!"],
  after: "Службові рядки, які Cargo пише під час роботи, тут пропущено.",
};

export const REVIEW = [
  "println! — показує напис.",
  "Компілятор перевіряє програму до запуску.",
  "cargo run — готує програму й запускає.",
];

export const DELIVERED = "Лист доставлено, напарнице! Ти спробувала все. Тепер Сарделя засинає на дивані під ковдрою. Добраніч!";
