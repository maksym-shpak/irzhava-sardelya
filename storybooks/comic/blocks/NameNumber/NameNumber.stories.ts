import type { Meta, StoryObj } from "@storybook/html-vite";
import { NAME } from "../../pages/Chapter2/content.ts";
import { nameNumber } from "./NameNumber.ts";

const meta: Meta = { title: "Блоки/Назви число" };
export default meta;

export const Round: StoryObj = {
  name: "Раунд із Котом-ворожкою",
  render: () => nameNumber(NAME),
};
