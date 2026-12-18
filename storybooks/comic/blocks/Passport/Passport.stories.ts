import type { Meta, StoryObj } from "@storybook/html-vite";
import { CHAPTERS } from "../chapters.ts";
import { passport } from "./Passport.ts";

const meta: Meta = { title: "Блоки/Паспорт" };
export default meta;

const pages = (done: number) => CHAPTERS.map((title, number) => ({ number, title, done: number < done }));

export const Empty: StoryObj = { name: "Порожній", render: () => passport(pages(0)) };
export const Traveller: StoryObj = { name: "Зі штампами", render: () => passport(pages(3)) };
