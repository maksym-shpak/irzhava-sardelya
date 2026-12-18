import type { Meta, StoryObj } from "@storybook/html-vite";
import { chapterZero } from "../Chapter0/Chapter0.ts";
import { mapPage } from "./MapPage.ts";

const meta: Meta = { title: "Сторінки/Мапа", parameters: { layout: "fullscreen" } };
export default meta;

export const First: StoryObj = { name: "Перший візит", render: () => mapPage() };
export const Delivered: StoryObj = { name: "Після глави 0", render: () => mapPage([0]) };

/** Мапа → глава 0 → мапа зі штампом. Прогрес живе, лише доки відкрита сторія. */
export const Adventure: StoryObj = {
  name: "Уся пригода",
  render: () => {
    const stage = document.createElement("div");
    const done: number[] = [];
    const open = (page: HTMLElement) => { stage.replaceChildren(page); scrollTo({ top: 0 }); };
    const showMap = () => open(mapPage(done, (number) => {
      if (number === 0) open(chapterZero({ onDone: () => { if (!done.includes(0)) done.push(0); }, onMap: showMap }));
    }));
    showMap();
    return stage;
  },
};
