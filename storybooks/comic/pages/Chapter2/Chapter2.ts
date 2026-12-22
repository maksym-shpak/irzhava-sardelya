import { addExit } from "../../blocks/AddExit/AddExit.ts";
import { comicPanel, sleepScene } from "../../blocks/ComicPanel/ComicPanel.ts";
import { guess } from "../../blocks/Guess/Guess.ts";
import { nameNumber } from "../../blocks/NameNumber/NameNumber.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { actionCards, answerCard, attemptCard, cardTable, exitDoor, hintCardShape, HINTS, loopArrow } from "../../primitives/Cards/Cards.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { letter } from "../../primitives/Letter/Letter.ts";
import { stamp } from "../../primitives/Stamp/Stamp.ts";
import { chapterShell, html, type Events, type Step } from "../chapterShell.ts";
import "./Chapter2.css";
import * as text from "./content.ts";

export const TITLE = "Кіт-ворожка";

/** Кадр і все, що під ним. */
const together = (...parts: Node[]) => { const box = document.createElement("div"); box.append(...parts); return box; };
const code = (source: string, label: string) => html(`<pre class="chapter-code" role="group" aria-label="${label}">${escapeHtml(source)}</pre>`);
const screen = (lines: string[]) => html(`<pre class="chapter-code screen" role="group" aria-label="Екран">${lines.map(escapeHtml).join("\n")}</pre>`);

/** Рядки коду (з нуля), що виконуються для кожної підказки: гілка if, else if або else. */
const BRANCH_LINES = { higher: [3, 4], lower: [5, 6], got: [7, 8] } as const;
/** Код із підсвіченою виконаною гілкою. */
const branchCode = (source: string, [from, to]: readonly [number, number]) => source.split("\n").map((line, i) =>
  i >= from && i <= to ? `<span class="branch-on">${escapeHtml(line)}</span>` : `${escapeHtml(line)}\n`).join("");

/** Крок 8: торкнись числа — побачиш програму, вивід і картку підказки саме для нього. */
function threeHints(): HTMLElement {
  const root = html(`
    <div class="chapter-card three-hints">
      <div class="three-picks" role="group" aria-label="Яке число назвала напарниця">${text.THREE_ROWS.map(({ guess: n }) =>
        `<button type="button" class="button" data-kind="secondary" data-n="${n}">guess = ${n}</button>`).join("")}</div>
      <div class="three-body"></div>
    </div>`);
  const picks = [...root.querySelectorAll<HTMLButtonElement>(".three-picks button")];
  const body = root.querySelector(".three-body")!;
  const choose = (n: number) => {
    const row = text.THREE_ROWS.find((item) => item.guess === n)!;
    picks.forEach((pick) => pick.setAttribute("aria-pressed", String(Number(pick.dataset.n) === n)));
    body.innerHTML = `
      <pre class="chapter-code" role="group" aria-label="Програма для ${n}; виконана гілка підсвічена">${branchCode(text.THREE_CODE(n), BRANCH_LINES[row.hint])}</pre>
      <pre class="chapter-code screen" role="group" aria-label="Екран">${escapeHtml(row.screen)}</pre>
      <svg class="three-card" viewBox="-60 -130 120 140" role="img" aria-label="${row.hint === "got" ? "Результат" : "Підказка"} «${HINTS[row.hint]}»">${hintCardShape(row.hint)}</svg>`;
  };
  picks.forEach((pick) => pick.addEventListener("click", () => choose(Number(pick.dataset.n))));
  choose(5);
  return root;
}

const STEPS = (events: Events): Step[] => {
  let note = "";
  // Успішну перевірку з break глава пам'ятає до кінця: від неї залежить крок 13.
  let solved = false;
  return [
    { title: "Нічна зміна", build: (_, next) => comicPanel(text.WAKE_UP, next) },
    { title: "Що ми пам'ятаємо?", build: (ready) => guess(text.REMEMBER, ready) },
    { title: "Лист від Кота-ворожки", build: (ready) => letter(text.LETTER.from, text.LETTER.text, ready) },
    { title: "Стіл із картками", build: (_, next) => comicPanel(text.TABLE, next) },
    { title: "Назви число", build: (ready) => nameNumber(text.NAME, ready) },
    {
      title: "Питання «так чи ні»", words: ["compare"], place: "before",
      build: (_, next) => together(
        comicPanel(text.COMPARE, next),
        code(text.COMPARE_CODE, "Програма з порівняннями"),
        html(`<ul class="chapter-answers" aria-label="Відповіді на порівняння">${text.COMPARE_ROWS.map(({ label, line, yes }) =>
          `<li><small>${label}</small><code>${escapeHtml(line)}</code>${answerCard(yes)}</li>`).join("")}</ul>`),
        screen(text.COMPARE_SCREEN),
      ),
    },
    {
      title: "if і else", words: ["condition", "if", "else"], place: "before",
      build: (_, next) => together(
        comicPanel(text.IF_ELSE, next),
        html(`<div class="chapter-card">${actionCards("else")}</div>`),
        code(text.IF_ELSE_CODE, "Програма з if і else"),
        screen(text.IF_ELSE_SCREEN),
      ),
    },
    { title: "Дві підказки й результат: else if", words: ["elseif"], place: "before", build: (_, next) => together(comicPanel(text.ELSE_IF, next), threeHints()) },
    { title: "Число замість умови", build: (ready) => guess(text.NUMBER_FOR_IF, ready) },
    {
      title: "Одна спроба й нове число",
      build: (_, next) => together(
        comicPanel(text.ONE_TRY, next),
        html(`<div class="chapter-attempts">${attemptCard(5)}<span aria-hidden="true">→</span>${attemptCard(6)}</div>`),
        code(text.ONE_TRY_CODE, "Програма зі зміною спроби"),
        screen(text.ONE_TRY_SCREEN),
      ),
    },
    {
      title: "Цикл і вихід", words: ["loop", "break"], place: "before",
      build: (_, next) => together(
        comicPanel(text.LOOP, next),
        html(`<div class="chapter-attempts">${loopArrow()}${exitDoor(false)}</div>`),
        code(text.LOOP_CODE, "Програма з циклом"),
        screen(text.LOOP_SCREEN),
      ),
    },
    { title: "Додай вихід", build: (ready) => addExit(text.EXIT, () => { solved = true; }, ready) },
    {
      title: "Цикл зупинено",
      key: () => String(solved),
      build: (_, next) => together(
        comicPanel([...(solved ? text.STOPPED_SOLVED : text.STOPPED_SHOWN), ...text.STOPPED_END], next),
        code(text.STOPPED_CODE, "Виправлена програма"),
        screen(text.EXIT.output),
      ),
    },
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
      title: "Число вгадано!",
      build: () => {
        const done = html(`
          <div class="chapter-done">
            ${stamp(2, TITLE)}
            <div class="chapter-sleepy"></div>
            <div class="chapter-result">${cardTable({ secret: "open", secretValue: 7, hint: "got" })}</div>
            ${bubble("narrator", text.RESULT)}
            ${bubble("cat", text.FINISHED)}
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

export function chapterTwo(events: Events = {}): HTMLElement {
  return chapterShell(2, TITLE, STEPS(events), events);
}
