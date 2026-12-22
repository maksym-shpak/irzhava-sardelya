import type { Meta, StoryObj } from "@storybook/html-vite";
import { kryhtaSvg } from "../Kryhta/Kryhta.ts";
import { parrotSvg } from "../Parrot/Parrot.ts";
import { sardelyaSvg } from "../Sardelya/Sardelya.ts";
import { figure, gallery } from "../html.ts";
import { VOROZHKA_MOODS, vorozhkaSvg, type VorozhkaMood } from "./Vorozhka.ts";

const meta: Meta = { title: "Примітиви/Кіт-ворожка" };
export default meta;

export const Moods: StoryObj = {
  name: "Настрої",
  render: () => gallery((Object.keys(VOROZHKA_MOODS) as VorozhkaMood[]).map((mood) => figure(vorozhkaSvg(mood), VOROZHKA_MOODS[mood]))),
};

export const Silhouettes: StoryObj = {
  name: "Силуети поряд із рештою",
  render: () => gallery([
    figure(sardelyaSvg("calm"), "Сарделя"),
    figure(vorozhkaSvg("calm"), "Кіт-ворожка"),
    figure(kryhtaSvg("calm"), "Крихта"),
    figure(parrotSvg("calm"), "Папуга"),
  ], 180),
};
