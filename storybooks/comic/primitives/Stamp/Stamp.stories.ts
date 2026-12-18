import type { Meta, StoryObj } from "@storybook/html-vite";
import { figure, gallery } from "../html.ts";
import { stamp } from "./Stamp.ts";

const meta: Meta = { title: "Примітиви/Штамп" };
export default meta;

export const Passport: StoryObj = {
  name: "Штампи",
  render: () => gallery(["Лапа в кіберпросторі", "Таємниця незмінної миски"].map((title, number) => figure(stamp(number, title), title))),
};
