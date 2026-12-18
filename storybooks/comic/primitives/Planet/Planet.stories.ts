import type { Meta, StoryObj } from "@storybook/html-vite";
import { gallery } from "../html.ts";
import { planet, type PlanetState } from "./Planet.ts";

const meta: Meta = { title: "Примітиви/Планета" };
export default meta;

const ROUTE: [string, PlanetState][] = [
  ["Лапа в кіберпросторі", "done"],
  ["Таємниця незмінної миски", "open"],
  ["Кіт-ворожка", "progress"],
  ["Один господар, одна рибка", "planned"],
];

export const States: StoryObj = {
  name: "Чотири стани й поверхні",
  render: () => gallery(ROUTE.map(([title, state], number) => planet(number, title, state)), 180),
};
