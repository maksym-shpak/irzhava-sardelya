import type { Meta, StoryObj } from "@storybook/html-vite";
import { figure, gallery } from "../html.ts";
import { READY, readySign, type Ready } from "./ReadySign.ts";

const meta: Meta = { title: "Примітиви/Табличка «Готово»" };
export default meta;

export const States: StoryObj = {
  name: "Стани",
  render: () => gallery((Object.keys(READY) as Ready[]).map((value) => figure(`<div style="max-width: 200px; margin: 0 auto">${readySign(value)}</div>`, READY[value]))),
};
