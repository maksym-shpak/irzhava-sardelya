import type { Meta, StoryObj } from "@storybook/html-vite";
import { EXIT } from "../../pages/Chapter2/content.ts";
import { addExit } from "./AddExit.ts";

const meta: Meta = { title: "Блоки/Додай вихід" };
export default meta;

export const Task: StoryObj = {
  name: "Цикл без виходу",
  render: () => addExit(EXIT),
};
