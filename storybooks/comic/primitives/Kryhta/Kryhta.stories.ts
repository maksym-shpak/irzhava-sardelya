import type { Meta, StoryObj } from "@storybook/html-vite";
import { sardelyaSvg } from "../Sardelya/Sardelya.ts";
import { figure, gallery } from "../html.ts";
import { KRYHTA_MOODS, kryhtaSvg, type KryhtaMood } from "./Kryhta.ts";

const meta: Meta = { title: "Примітиви/Крихта" };
export default meta;

export const Moods: StoryObj = {
  name: "Настрої",
  render: () => gallery((Object.keys(KRYHTA_MOODS) as KryhtaMood[]).map((mood) => figure(kryhtaSvg(mood), KRYHTA_MOODS[mood]))),
};

export const NextToSardelya: StoryObj = {
  name: "Поряд із Сарделею",
  render: () => gallery([figure(sardelyaSvg("calm"), "Сарделя"), figure(kryhtaSvg("calm"), "Крихта")]),
};
