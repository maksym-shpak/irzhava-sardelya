import { button } from "../primitives/Button/Button.ts";
import { term, type TermId } from "../primitives/Term/Term.ts";
import "./chapter.css";

/**
 * Сторінка нічого не зберігає: про завершення й повернення на мапу вона лише повідомляє.
 * `onDone` може повернути примітку про результат збереження — фінал покаже її поруч зі штампом.
 */
export type Events = { onDone?: () => string | void; onMap?: () => void };

/** Крок сам викликає `ready`, коли можна йти далі; `next` переходить одразу. */
export type Step = {
  title: string; words?: TermId[]; place?: "before" | "answered";
  /** Коли значення змінюється, крок будується заново. */
  key?: () => string;
  build: (ready: () => void, next: () => void) => Node;
};

export function html(markup: string): HTMLElement {
  const element = document.createElement("div");
  element.innerHTML = markup;
  return element;
}

export function chapterShell(number: number, title: string, steps: Step[], events: Events): HTMLElement {
  const root = document.createElement("main");
  root.className = "chapter";
  root.innerHTML = `
    <header class="chapter-top">
      ${button("← На мапу", "secondary")}
      <progress aria-label="Шлях главою"></progress>
      <span class="chapter-count"></span>
    </header>
    <h1>Планета ${number}. ${title}</h1>
    <div class="chapter-steps"></div>
    <nav class="chapter-nav" aria-label="Кроки">${button("Попередній крок", "secondary")}${button("Далі")}</nav>`;
  const [map, back, forward] = root.querySelectorAll("button") as unknown as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
  const holder = root.querySelector(".chapter-steps")!;
  // Крок будується один раз, тому відповіді лишаються, коли читачка повертається назад.
  const built: (HTMLElement | undefined)[] = [];
  const ready = new Set<number>();
  let current = 0;

  function show(index: number, focus = true) {
    current = index;
    document.querySelectorAll<HTMLElement>(".term-card:popover-open").forEach((card) => card.hidePopover());
    const step = steps[index]!;
    // Крок, що залежить від попередніх дій, будується заново, коли вони змінилися.
    if (built[index] && step.key && built[index]!.dataset.key !== step.key()) { built[index]!.remove(); built[index] = undefined; }
    if (!built[index]) {
      const section = document.createElement("section");
      section.innerHTML = `<h2 tabindex="-1">${step.title}</h2>`;
      section.append(step.build(() => { ready.add(index); paintNav(); }, () => show(index + 1)));
      if (step.words) {
        const words = html(`<p class="chapter-words">Нові слова: ${step.words.map((word) => term(word)).join(" ")}</p>`);
        // `before` — слова потрібні для вибору, тож стоять над кроком; `answered` — з'являються після відповіді.
        if (step.place === "before") {
          words.firstElementChild!.classList.add("chapter-words-before");
          section.querySelector("h2")!.after(words);
        }
        else section.append(words);
        if (step.place === "answered") { words.hidden = true; section.addEventListener("click", () => { words.hidden = !ready.has(index); }); }
      }
      if (step.key) section.dataset.key = step.key();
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
