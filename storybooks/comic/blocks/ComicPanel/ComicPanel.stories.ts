import type { Meta, StoryObj } from "@storybook/html-vite";
import { comicPanel, type Beat } from "./ComicPanel.ts";

const meta: Meta = { title: "Блоки/Комікс-кадр" };
export default meta;

const FIRST_DELIVERY: Beat[] = [
  { scene: "room", cat: "sleepy", speaker: "narrator", text: "Удень Сарделя спить на дивані. Хр-р-р…" },
  { cat: "surprised", speaker: "cat", text: "Ой! Уже ніч? Напарнице, прокидайся!" },
  { cat: "happy", speaker: "cat", text: "Ми з тобою — космічна пошта. Летімо!" },
  { scene: "space", speaker: "narrator", text: "Ракета мчить до першої планети." },
  { scene: "planet", cat: "calm", parrot: "calm", speaker: "parrot", text: "Вітаю! Покажіть ваш лист." },
  { cat: "worried", speaker: "cat", text: "Я ще не вмію писати листи комп'ютеру…" },
  { cat: "happy", parrot: "approves", speaker: "parrot", text: "Навчимо! Лист для комп'ютера називається програмою." },
];

const BOWLS: Beat[] = [
  { scene: "bowls", cat: "happy", chef: "calm", bowl: { value: 3, highlight: "value" }, speaker: "chef", text: "Привіт! Я Крихта. Це моя миска, у ній 3 цукерки. Число 3 — це значення." },
  { cat: "proud", bowl: { value: 3, highlight: "name" }, speaker: "chef", text: "Посуд із підписом-іменем і значенням усередині — це змінна. Моя миска — перший приклад." },
  { cat: "worried", chef: "surprised", parrot: "checking", bowl: { value: 3, sealed: true }, speaker: "chef", text: "Ой! Треба, щоб цукерок стало 5!" },
  { cat: "proud", chef: "happy", parrot: "approves", bowl: { value: 5, before: 3, state: "updated" }, speaker: "chef", text: "Бачу 5! Ти допомогла, напарнице!" },
  { cat: "surprised", chef: "calm", parrot: "calm", bowl: { value: 5, sealed: true }, ready: "no", speaker: "chef", text: "У мене ще тарілка ready: на ній картка «так» або «ні»." },
  { cat: "happy", chef: "happy", ready: "yes", speaker: "cat", text: "Готово! Кладу картку «так» на тарілку." },
];

/** Крок 4 сценарію глави 2: загальний кадр, потім крупний кадр столу для кроків 5–8. Репліки дослівно. */
const CARDS: Beat[] = [
  { scene: "planet", cat: "happy", oracle: "calm", table: { fan: true }, speaker: "narrator", text: "Посеред планети стоїть стіл. На ньому лежить закрита картка із загаданим числом." },
  { speaker: "oracle", text: "Мур-р. Я Кіт-ворожка. Я загадав число. Спробуй вгадати, а я підкажу." },
  { oracle: "divine", speaker: "oracle", text: "Підказки дві: «більше» і «менше». А «вгадала» — це вже результат. Обирай число на картках." },
  { cat: "happy", speaker: "cat", text: "Спробуймо, напарнице! На картках числа 5, 7 і 9." },
];

const CLOSE: Beat[] = [
  { view: "table", cat: "calm", oracle: "divine", table: { fan: true }, speaker: "cat", text: "Назви число, напарнице. Кіт покаже підказку." },
  { cat: "surprised", oracle: "cheer", table: { guess: 5, hint: "higher" }, speaker: "oracle", text: "Ти назвала 5. Підказка: «більше». Назви число більше за 5." },
  { cat: "worried", oracle: "cheer", table: { guess: 9, hint: "lower", strip: [{ guess: 5, hint: "higher" }] }, speaker: "oracle", text: "Ти назвала 9. Підказка: «менше». Назви число менше за 9." },
  { cat: "happy", oracle: "happy", parrot: "approves", table: { secret: "open", guess: 7, hint: "got", strip: [{ guess: 5, hint: "higher" }, { guess: 9, hint: "lower" }] }, speaker: "oracle", text: "Ти назвала 7. Вгадала! Загадане число — 7." },
  { cat: "surprised", oracle: "calm", parrot: "calm", table: { secret: "open", guess: 5 }, speaker: "oracle", text: "Я не вгадую, а питаю: «Твоє число менше за моє?» Відповідь — «так» або «ні»." },
];

export const OracleTable: StoryObj = {
  name: "Стіл Кота-ворожки: загальний кадр",
  render: () => comicPanel(CARDS),
};

export const TableClose: StoryObj = {
  name: "Стіл Кота-ворожки: крупно",
  render: () => comicPanel(CLOSE),
};

export const TableCloseGuess: StoryObj = {
  name: "Стіл Кота-ворожки: крупно, спроба",
  render: () => comicPanel(CLOSE, undefined, 2),
};

export const TableCloseGot: StoryObj = {
  name: "Стіл Кота-ворожки: крупно, збіг",
  render: () => comicPanel(CLOSE, undefined, 3),
};

export const BowlPlanet: StoryObj = {
  name: "Планета Мисок",
  render: () => comicPanel(BOWLS),
};

export const Story: StoryObj = {
  name: "Перша доставка",
  render: () => comicPanel(FIRST_DELIVERY),
};
