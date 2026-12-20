import type { Meta, StoryObj } from "@storybook/html-vite";
import { chapterOne } from "./Chapter1.ts";

const meta: Meta = { title: "Сторінки/Глава 1", parameters: { layout: "fullscreen" } };
export default meta;

export const Delivery: StoryObj = { name: "Миска Крихти", render: () => chapterOne() };
