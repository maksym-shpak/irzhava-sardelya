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

export const Story: StoryObj = {
  name: "Перша доставка",
  render: () => comicPanel(FIRST_DELIVERY),
};
