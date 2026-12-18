import type { Meta, StoryObj } from "@storybook/html-vite";
import { glossary } from "./Glossary.ts";

const meta: Meta = { title: "Блоки/Словничок" };
export default meta;

export const All: StoryObj = { name: "Усі слова", render: glossary };
