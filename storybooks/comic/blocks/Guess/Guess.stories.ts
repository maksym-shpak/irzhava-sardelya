import type { Meta, StoryObj } from "@storybook/html-vite";
import { guess } from "./Guess.ts";

const meta: Meta = { title: "Блоки/Здогадка" };
export default meta;

export const Order: StoryObj = {
  name: "Що покаже екран",
  render: () => guess({
    question: "Що покаже екран?",
    code: `fn main() {\n    println!("Мяу!");\n    println!("Мур!");\n}`,
    choices: [
      { id: "a", label: "«Мяу!», потім «Мур!»", explain: "Комп'ютер іде по рядках зверху вниз." },
      { id: "b", label: "Лише «Мур!»", explain: "Здається, що другий рядок затирає перший. Але кожен println! пише з нового рядка." },
    ],
    correct: "a",
    screen: ["Мяу!", "Мур!"],
  }),
};
