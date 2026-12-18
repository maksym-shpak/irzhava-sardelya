import type { Meta, StoryObj } from "@storybook/html-vite";
import { MOODS, sardelyaButton, sardelyaSvg, type Mood } from "./Sardelya.ts";

const meta: Meta<{ mood: Mood }> = {
  title: "Примітиви/Сарделя",
  argTypes: { mood: { name: "настрій", control: { type: "select", labels: MOODS }, options: Object.keys(MOODS) } },
};
export default meta;

export const Emotions: StoryObj = {
  name: "Настрої",
  render: () => `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 40px; padding: 32px">${(Object.keys(MOODS) as Mood[])
    .map((mood) => `<figure style="margin: 0; text-align: center">${sardelyaSvg(mood)}<figcaption>${MOODS[mood]}</figcaption></figure>`)
    .join("")}</div>`,
};

/** Торкнись: Сарделя підстрибне й змінить настрій. */
export const Tap: StoryObj<{ mood: Mood }> = {
  name: "Дотик",
  args: { mood: "calm" },
  render: ({ mood }) => {
    const moods = Object.keys(MOODS) as Mood[];
    const stage = document.createElement("div");
    stage.style.cssText = "max-width: 360px; margin: 32px auto";
    let current = moods.indexOf(mood);
    const show = () => {
      const button = sardelyaButton(moods[current]!, () => {
        current = (current + 1) % moods.length;
        setTimeout(() => { show(); stage.querySelector("button")?.focus(); }, 600);
      });
      stage.replaceChildren(button);
    };
    show();
    return stage;
  },
};
