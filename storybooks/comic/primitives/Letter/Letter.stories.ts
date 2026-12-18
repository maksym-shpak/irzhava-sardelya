import type { Meta, StoryObj } from "@storybook/html-vite";
import { letter } from "./Letter.ts";

const meta: Meta = { title: "Примітиви/Лист" };
export default meta;

export const Sealed: StoryObj = {
  name: "Відкрий лист",
  render: () => {
    const stage = document.createElement("div");
    stage.style.padding = "24px";
    stage.append(letter("планети Мисок", "Дорога Сарделе! У нас щось дивне коїться з мисками. Прилітай!"));
    return stage;
  },
};
