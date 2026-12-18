import type { Meta, StoryObj } from "@storybook/html-vite";
import { button, KINDS, type Kind } from "./Button.ts";

type Args = { label: string; kind: Kind; disabled: boolean };
const meta: Meta<Args> = {
  title: "Примітиви/Кнопка",
  argTypes: {
    label: { name: "підпис", control: "text" },
    kind: { name: "вигляд", control: { type: "radio", labels: KINDS }, options: Object.keys(KINDS) },
    disabled: { name: "неактивна", control: "boolean" },
  },
};
export default meta;

export const All: StoryObj = {
  name: "Усі стани",
  render: () => `<div style="display: flex; flex-wrap: wrap; gap: 20px; padding: 24px">
    ${button("Відправити")}${button("Назад", "secondary")}${button("Далі", "primary", true)}
  </div>`,
};

export const One: StoryObj<Args> = {
  name: "Одна кнопка",
  args: { label: "Спробувати ще", kind: "primary", disabled: false },
  render: ({ label, kind, disabled }) => `<div style="padding: 24px">${button(label, kind, disabled)}</div>`,
};
