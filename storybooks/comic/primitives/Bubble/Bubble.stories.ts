import type { Meta, StoryObj } from "@storybook/html-vite";
import { bubble, SPEAKERS, type Speaker } from "./Bubble.ts";

const meta: Meta<{ speaker: Speaker; text: string }> = {
  title: "Примітиви/Репліка",
  argTypes: {
    speaker: { name: "хто говорить", control: { type: "select", labels: SPEAKERS }, options: Object.keys(SPEAKERS) },
    text: { name: "текст", control: "text" },
  },
};
export default meta;

export const All: StoryObj = {
  name: "Усі голоси",
  render: () => `<div style="display: grid; gap: 8px; justify-items: start; padding: 24px">
    ${bubble("narrator", "Уночі Сарделя стає космічною листоношею.")}
    ${bubble("cat", "Напарнице, нам прийшов лист!")}
    ${bubble("parrot", "Спершу я його перевірю.")}
    ${bubble("chef", "Мій лічильник показує 3.")}
  </div>`,
};

export const One: StoryObj<{ speaker: Speaker; text: string }> = {
  name: "Одна репліка",
  args: { speaker: "cat", text: "Мяу! Куди летимо?" },
  render: ({ speaker, text }) => bubble(speaker, text),
};
