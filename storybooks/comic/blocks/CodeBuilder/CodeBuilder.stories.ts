import type { Meta, StoryObj } from "@storybook/html-vite";
import { codeBuilder, type Task } from "./CodeBuilder.ts";

const meta: Meta = { title: "Блоки/Склади код" };
export default meta;

const GREETING: Task = {
  goal: "Склади лист: спершу екран каже «Привіт, Сарделю!», а потім «Мяу!».",
  blocks: [
    { id: "meow", code: `println!("Мяу!");`, output: "Мяу!" },
    { id: "typo", code: `printn!("Мяу!");`, error: "Стоп! Я не знаю команди «printn!». Може, ти хочеш «println!»?" },
    { id: "hello", code: `println!("Привіт, Сарделю!");`, output: "Привіт, Сарделю!" },
  ],
  expected: ["Привіт, Сарделю!", "Мяу!"],
};

export const Letter: StoryObj = {
  name: "Лист для комп'ютера",
  render: () => codeBuilder(GREETING),
};
