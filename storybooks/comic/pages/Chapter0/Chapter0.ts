import { codeBuilder } from "../../blocks/CodeBuilder/CodeBuilder.ts";
import { comicPanel, sleepScene } from "../../blocks/ComicPanel/ComicPanel.ts";
import { guess } from "../../blocks/Guess/Guess.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { letter } from "../../primitives/Letter/Letter.ts";
import { stamp } from "../../primitives/Stamp/Stamp.ts";
import { term, type TermId } from "../../primitives/Term/Term.ts";
import { DELIVERED, FIX, LETTER, MEET_PARROT, REVIEW, RUN, SCREEN_ORDER, TYPO, WAKE_UP } from "./content.ts";
import "./Chapter0.css";

export const TITLE = "Лапа в кіберпросторі";

/**
 * Сторінка нічого не зберігає: про завершення й повернення на мапу вона лише повідомляє.
 * `onDone` може повернути примітку про результат збереження — фінал покаже її поруч зі штампом.
 */
export type Events = { onDone?: () => string | void; onMap?: () => void };

/** Крок сам викликає `ready`, коли можна йти далі; `next` переходить одразу. */
type Step = { title: string; words?: TermId[]; build: (ready: () => void, next: () => void) => Node };

function html(markup: string): HTMLElement {
  const element = document.createElement("div");
  element.innerHTML = markup;
  return element;
}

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

export function chapterZero(events: Events = {}): HTMLElement {
  const root = document.createElement("main");
  root.className = "chapter";
  root.innerHTML = `
    <header class="chapter-top">
      ${button("← На мапу", "secondary")}
      <progress aria-label="Шлях главою"></progress>
      <span class="chapter-count"></span>
    </header>
    <h1>Планета 0. ${TITLE}</h1>
    <div class="chapter-steps"></div>
    <nav class="chapter-nav" aria-label="Кроки">${button("Попередній крок", "secondary")}${button("Далі")}</nav>`;
  const [map, back, forward] = root.querySelectorAll("button") as unknown as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
  const holder = root.querySelector(".chapter-steps")!;
  const steps = STEPS(events);
  // Крок будується один раз, тому відповіді лишаються, коли читачка повертається назад.
  const built: (HTMLElement | undefined)[] = [];
  const ready = new Set<number>();
  let current = 0;

  function show(index: number, focus = true) {
    current = index;
    document.querySelectorAll<HTMLElement>(".term-card:popover-open").forEach((card) => card.hidePopover());
    const step = steps[index]!;
    if (!built[index]) {
      const section = document.createElement("section");
      section.innerHTML = `<h2 tabindex="-1">${step.title}</h2>`;
      section.append(step.build(() => { ready.add(index); paintNav(); }, () => show(index + 1)));
      if (step.words) section.append(html(`<p class="chapter-words">Нові слова: ${step.words.map((word) => term(word)).join(" ")}</p>`));
      built[index] = section;
      holder.append(section);
    }
    built.forEach((section, i) => { if (section) section.hidden = i !== index; });
    paintNav();
    if (focus) {
      scrollTo({ top: 0 });
      built[index]!.querySelector("h2")!.focus({ preventScroll: true });
    }
  }

  function paintNav() {
    const progress = root.querySelector("progress")!;
    progress.max = steps.length;
    progress.value = current + 1;
    root.querySelector(".chapter-count")!.textContent = `Крок ${current + 1} з ${steps.length}`;
    back.hidden = current === 0 || current === steps.length - 1;
    // «Далі» з'являється лише там, де крок сам не веде вперед і вже пройдений.
    forward.hidden = !ready.has(current);
  }

  map.addEventListener("click", () => events.onMap?.());
  back.addEventListener("click", () => show(current - 1));
  forward.addEventListener("click", () => show(current + 1));
  show(0, false);
  return root;
}
