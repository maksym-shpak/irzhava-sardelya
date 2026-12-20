import type { Meta, StoryObj } from "@storybook/html-vite";
import { chapterZero } from "../Chapter0/Chapter0.ts";
import { mapPage, type Progress } from "./MapPage.ts";

const meta: Meta = { title: "Сторінки/Мапа", parameters: { layout: "fullscreen" } };
export default meta;

export const First: StoryObj = { name: "Перший візит", render: () => mapPage() };
export const Started: StoryObj = { name: "Глава 0 у процесі", render: () => mapPage({ 0: "in-progress" }) };
export const Delivered: StoryObj = { name: "Після глави 0", render: () => mapPage({ 0: "done" }) };
/** Дві готові й пройдені глави: репліка про два листи, два штампи. */
export const DeliveredTwo: StoryObj = { name: "Після глав 0 і 1", render: () => mapPage({ 0: "done", 1: "done" }, undefined, [0, 1]) };
/** Заплановані глави не мають ні штампа, ні змінених привітання й паспорта, хоч би що їм передали. */
export const PlannedIgnored: StoryObj = { name: "Завершена запланована глава", render: () => mapPage({ 5: "done" }) };

/**
 * Мапа → глава 0 → мапа. Прогрес живе, лише доки відкрита сторія:
 * вихід до завершення дає «У процесі», завершення — один штамп, повторне відкриття зберігає «Пройдено».
 */
export const Adventure: StoryObj = {
  name: "Уся пригода",
  render: () => {
    const stage = document.createElement("div");
    const progress: Progress = {};
    const open = (page: HTMLElement) => { stage.replaceChildren(page); scrollTo({ top: 0 }); };
    const showMap = () => open(mapPage(progress, (number) => {
      if (number !== 0) return;
      if (progress[0] !== "done") progress[0] = "in-progress";
      open(chapterZero({ onDone: () => { progress[0] = "done"; }, onMap: showMap }));
    }));
    showMap();
    return stage;
  },
};
