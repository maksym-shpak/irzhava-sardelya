import type { Meta, StoryObj } from "@storybook/html-vite";
import { figure, gallery } from "../html.ts";
import { bowl, type BowlOptions } from "./Bowl.ts";

const meta: Meta<BowlOptions> = {
  title: "Примітиви/Миска",
  argTypes: {
    value: { name: "значення", control: { type: "number" } },
    name: { name: "ім'я", control: "text" },
    state: { name: "стан", control: { type: "select", labels: { plain: "записано", stale: "не оновлено", updated: "оновлено" } }, options: ["plain", "stale", "updated"] },
    highlight: { name: "виділити", control: { type: "select", labels: { value: "значення", name: "ім'я" } }, options: ["value", "name"] },
  },
};
export default meta;

const show = (items: [BowlOptions, string][]) => gallery(items.map(([options, label]) => figure(bowl(options), label)));

export const States: StoryObj = {
  name: "Стани",
  render: () => show([
    [{ value: 3 }, "відкрита"],
    [{ value: 3, sealed: true }, "запакована"],
    [{ value: 3, sealed: true, state: "stale" }, "Папуга зупинив"],
    [{ value: 5, state: "updated" }, "записано 5"],
    [{ value: 5, before: 3, state: "updated" }, "було й стало"],
  ]),
};

export const Highlights: StoryObj = {
  name: "Виділення",
  render: () => show([[{ value: 3, highlight: "value" }, "значення"], [{ value: 3, highlight: "name" }, "ім'я змінної"]]),
};

export const One: StoryObj<BowlOptions> = {
  name: "Одна миска",
  args: { value: 3, name: "candies", state: "plain" },
  render: (options) => `<div style="max-width: 320px; padding: 24px">${bowl(options)}</div>`,
};
