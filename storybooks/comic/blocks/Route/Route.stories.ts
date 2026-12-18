import type { Meta, StoryObj } from "@storybook/html-vite";
import { CHAPTERS } from "../chapters.ts";
import { route } from "./Route.ts";

const meta: Meta = { title: "Блоки/Маршрут" };
export default meta;

export const SpacePost: StoryObj = {
  name: "Космічна пошта",
  render: () => route(CHAPTERS.map((title, number) => ({ number, title, state: number === 0 ? "done" : number === 1 ? "open" : number === 2 ? "progress" : "planned" }))),
};

/** Єдина готова планета: ракета стартує окремо, одне натискання — один переліт і одне прибуття. */
export const OneReady: StoryObj = {
  name: "Одна готова планета",
  render: () => {
    const stage = document.createElement("div");
    const log = document.createElement("p");
    log.setAttribute("role", "status");
    let arrivals = 0;
    log.textContent = "Прибуттів: 0";
    stage.append(route(CHAPTERS.map((title, number) => ({ number, title, state: number === 0 ? "open" : "planned" })), () => { log.textContent = `Прибуттів: ${++arrivals}`; }), log);
    return stage;
  },
};
