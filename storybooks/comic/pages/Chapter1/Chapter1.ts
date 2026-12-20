import { allowChange } from "../../blocks/AllowChange/AllowChange.ts";
import { comicPanel, sleepScene } from "../../blocks/ComicPanel/ComicPanel.ts";
import { guess } from "../../blocks/Guess/Guess.ts";
import { bowl } from "../../primitives/Bowl/Bowl.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { letter } from "../../primitives/Letter/Letter.ts";
import { readySign } from "../../primitives/ReadySign/ReadySign.ts";
import { stamp } from "../../primitives/Stamp/Stamp.ts";
import { chapterShell, html, type Events, type Step } from "../chapterShell.ts";
import * as text from "./content.ts";

export const TITLE = "Таємниця незмінної миски";

/** Кадр і все, що під ним. */
const together = (...parts: Node[]) => { const box = document.createElement("div"); box.append(...parts); return box; };
const code = (source: string, label: string) => html(`<pre class="chapter-code" role="group" aria-label="${label}">${escapeHtml(source)}</pre>`);

const STEPS = (events: Events): Step[] => {
  let note = "";
  // Успішну перевірку з mut глава пам'ятає до кінця: від неї залежить крок 9.
  let solved = false;
  return [
    { title: "Нічна зміна", build: (_, next) => comicPanel(text.WAKE_UP, next) },
    { title: "Що ми пам'ятаємо?", build: (ready) => guess(text.REMEMBER, ready) },
    { title: "Лист із планети Мисок", build: (ready) => letter(text.LETTER.from, text.LETTER.text, ready) },
    { title: "Миска Крихти", words: ["value", "variable"], place: "before", build: (_, next) => comicPanel(text.BOWL, next) },
    { title: "Здогадка про let", words: ["let"], place: "before", build: (ready) => guess(text.FIRST_LET, ready) },
    { title: "Замовлення змінилося", words: ["assign"], place: "before", build: (_, next) => together(comicPanel(text.NEW_ORDER, next), code("candies = 5;", "Новий запис")) },
    { title: "Змінити без mut", words: ["mut"], place: "answered", build: (ready) => guess(text.NO_MUT, ready) },
    { title: "Дозволь змінювати", build: (ready) => allowChange(text.ALLOW, () => { solved = true; }, ready) },
    {
      title: "Миска після змін",
      key: () => String(solved),
      build: (_, next) => together(
        comicPanel([...(solved ? text.CHANGED_SOLVED : text.CHANGED_SHOWN), ...text.CHANGED_END], next),
        code(text.CHANGED_CODE, "Програма з mut"),
        html(`<pre class="chapter-code screen" role="group" aria-label="Екран">${text.ALLOW.output.map(escapeHtml).join("\n")}</pre>`),
      ),
    },
    {
      title: "Два види записок", words: ["type", "integer", "boolean"], place: "before",
      build: (_, next) => together(
        comicPanel(text.TWO_KINDS, next),
        html(`<pre class="chapter-code" role="group" aria-label="Програма">${text.LABELLED.map(({ label, code: line }) => (label ? `    <small>${label}</small>\n` : "") + escapeHtml(line)).join("\n")}</pre>`),
      ),
    },
    { title: "Здогадка про типи", build: (ready) => guess(text.MARK_READY, ready) },
    {
      title: "Що ми дізналися",
      build: (_, next) => {
        const review = html(`
          <div class="chapter-card">
            <ul>${text.REVIEW.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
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
            ${stamp(1, TITLE)}
            <div class="chapter-sleepy"></div>
            <div class="chapter-result">${bowl({ value: 5, sealed: true })}${readySign("yes")}</div>
            ${bubble("narrator", text.RESULT)}
            ${bubble("cat", text.DELIVERED)}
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

export function chapterOne(events: Events = {}): HTMLElement {
  return chapterShell(1, TITLE, STEPS(events), events);
}
