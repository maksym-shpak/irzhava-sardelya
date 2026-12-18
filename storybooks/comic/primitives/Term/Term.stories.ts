import type { Meta, StoryObj } from "@storybook/html-vite";
import { term, TERMS, type TermId } from "./Term.ts";

const meta: Meta = { title: "Примітиви/Слово зі словничка" };
export default meta;

export const Words: StoryObj = {
  name: "Натисни на слово",
  render: () => `<div style="display: flex; flex-wrap: wrap; gap: 16px; padding: 24px">${(Object.keys(TERMS) as TermId[]).map((id) => term(id)).join("")}</div>`,
};
