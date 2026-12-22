import type { Meta, StoryObj } from "@storybook/html-vite";
import { chapterTwo } from "./Chapter2.ts";

const meta: Meta = { title: "Сторінки/Глава 2", parameters: { layout: "fullscreen" } };
export default meta;

export const Oracle: StoryObj = { name: "Кіт-ворожка", render: () => chapterTwo() };
