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

export const BowlPlanet: StoryObj = {
  name: "Планета Мисок",
  render: () => comicPanel(BOWLS),
};

export const Story: StoryObj = {
  name: "Перша доставка",
  render: () => comicPanel(FIRST_DELIVERY),
};
