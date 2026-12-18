import type { Meta, StoryObj } from "@storybook/html-vite";
import { CHAPTERS } from "../chapters.ts";
import { route } from "./Route.ts";

const meta: Meta = { title: "Блоки/Маршрут" };
export default meta;

export const SpacePost: StoryObj = {
  name: "Космічна пошта",
  render: () => route(CHAPTERS.map((title, number) => ({ number, title, state: number === 0 ? "done" : number === 1 ? "open" : "planned" }))),
};
