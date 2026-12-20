import { codeBuilder } from "../../blocks/CodeBuilder/CodeBuilder.ts";
import { comicPanel, sleepScene } from "../../blocks/ComicPanel/ComicPanel.ts";
import { guess } from "../../blocks/Guess/Guess.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { letter } from "../../primitives/Letter/Letter.ts";
import { stamp } from "../../primitives/Stamp/Stamp.ts";
import { DELIVERED, FIX, LETTER, MEET_PARROT, REVIEW, RUN, SCREEN_ORDER, TYPO, WAKE_UP } from "./content.ts";
import { chapterShell, html, type Events, type Step } from "../chapterShell.ts";

export const TITLE = "Лапа в кіберпросторі";

const STEPS = (events: Events): Step[] => {
  let note = "";
  return [
  { title: "Нічна зміна", build: (_, next) => comicPanel(WAKE_UP, next) },
  { title: "Лист із планети", words: ["program"], build: (ready) => letter(LETTER.from, LETTER.text, ready) },
  { title: "Здогадка: що на екрані?", build: (ready) => guess(SCREEN_ORDER, ready) },
  { title: "Хто перевіряє листи", words: ["compiler"], build: (_, next) => comicPanel(MEET_PARROT, next) },
  { title: "Здогадка: що зробить Папуга?", words: ["macro"], build: (ready) => guess(TYPO, ready) },
  { title: "Тепер ти: склади лист", build: (ready) => codeBuilder(FIX, undefined, ready) },
  { title: "Запускаємо!", words: ["terminal", "cargo"], build: (ready) => guess(RUN, ready) },
  {
    title: "Що ми дізналися",
    build: (_, next) => {
      const review = html(`
        <div class="chapter-card">
          <ul>${REVIEW.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
          ${button("Завершити главу")}
        </div>`);
      review.querySelector("button")!.addEventListener("click", () => { note = events.onDone?.() || ""; next(); });
      return review;
    },
  },
  {
    title: "Доставлено!",
    build: () => {
      const done = html(`
        <div class="chapter-done">
          ${stamp(0, TITLE)}
          <div class="chapter-sleepy"></div>
          ${bubble("cat", DELIVERED)}
          ${note ? `<p class="chapter-note" role="status">${escapeHtml(note)}</p>` : ""}
          ${button("Повернутися на мапу")}
        </div>`);
      done.querySelector(".chapter-sleepy")!.append(sleepScene());
      done.querySelector("button")!.addEventListener("click", () => events.onMap?.());
      return done;
    },
  },
  ];
};

export type { Events };

export function chapterZero(events: Events = {}): HTMLElement {
  return chapterShell(0, TITLE, STEPS(events), events);
}
