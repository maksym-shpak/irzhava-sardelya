import type { Meta, StoryObj } from "@storybook/html-vite";
import { figure, gallery } from "../html.ts";
import { PARROT_MOODS, parrotSvg, type ParrotMood } from "./Parrot.ts";

const meta: Meta = { title: "Примітиви/Папуга" };
export default meta;

export const Moods: StoryObj = {
  name: "Настрої",
  render: () => gallery((Object.keys(PARROT_MOODS) as ParrotMood[]).map((mood) => figure(parrotSvg(mood), PARROT_MOODS[mood]))),
};
