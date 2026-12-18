import type { Meta, StoryObj } from "@storybook/html-vite";
import { chapterZero } from "./Chapter0.ts";

const meta: Meta = { title: "Сторінки/Глава 0", parameters: { layout: "fullscreen" } };
export default meta;

export const Delivery: StoryObj = { name: "Перша доставка", render: () => chapterZero() };
