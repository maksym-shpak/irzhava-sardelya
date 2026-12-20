import type { Meta, StoryObj } from "@storybook/html-vite";
import { ALLOW } from "../../pages/Chapter1/content.ts";
import { allowChange } from "./AllowChange.ts";

const meta: Meta = { title: "Блоки/Дозволь змінювати" };
export default meta;

export const Task: StoryObj = {
  name: "Миска Крихти",
  render: () => allowChange(ALLOW),
};
