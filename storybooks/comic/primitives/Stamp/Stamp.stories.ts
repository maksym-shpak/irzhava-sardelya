import type { Meta, StoryObj } from "@storybook/html-vite";
import { figure, gallery } from "../html.ts";
import { stamp } from "./Stamp.ts";

const meta: Meta = { title: "Примітиви/Штамп" };
export default meta;

export const Passport: StoryObj = {
  name: "Штампи",
  render: () => gallery(["Лапа в кіберпросторі", "Таємниця незмінної миски"].map((title, number) => figure(stamp(number, title), title))),
};

/** Той самий штамп у розмірі паспорта (160 px) і фіналу (200 px): написи дуг ≥ 16 px. */
export const Sizes: StoryObj = {
  name: "Розміри штампа",
  render: () =>
    gallery(
      [160, 200].map((size) => figure(`<div style="width: ${size}px; margin: 0 auto">${stamp(0, "Лапа в кіберпросторі")}</div>`, `${size} px`)),
    ),
};
