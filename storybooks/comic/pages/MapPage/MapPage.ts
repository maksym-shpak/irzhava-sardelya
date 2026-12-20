import { CHAPTERS } from "../../blocks/chapters.ts";
import { glossary } from "../../blocks/Glossary/Glossary.ts";
import { passport } from "../../blocks/Passport/Passport.ts";
import { route } from "../../blocks/Route/Route.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { sardelyaSvg } from "../../primitives/Sardelya/Sardelya.ts";
import "./MapPage.css";

/** Глави, які вже можна пройти: лише вони відкриваються й мають проходження. */
const READY = [0];

export type Progress = Partial<Record<number, "in-progress" | "done">>;

/** Мапа нічого не зберігає: проходження за номерами глав передає той, хто її показує. */
export function mapPage(progress: Progress = {}, onArrive?: (number: number) => void, ready: readonly number[] = READY): HTMLElement {
  const root = document.createElement("main");
  root.className = "map";
  // Проходження запланованих глав ігнорується до будь-якого подальшого використання.
  const known = (number: number) => (ready.includes(number) ? progress[number] : undefined);
  const delivered = ready.filter((number) => known(number) === "done").length;
  const started = ready.some((number) => known(number) === "in-progress");
  const greeting = delivered > 1
    ? "Ми доставили вже два листи! Чудова робота, напарнице."
    : delivered ? "Перший лист доставлено! Дякую, напарнице."
    : started ? "Напарнице, лист чекає — повернімося до планети з прапорцем!" : "Напарнице, торкнися планети з прапорцем — і летимо!";
  root.innerHTML = `
    <h1>Космічна пошта</h1>
    <div class="map-hello">
      <div class="map-cat">${sardelyaSvg(delivered ? "happy" : "calm")}</div>
      ${bubble("cat", greeting)}
    </div>`;
  const pages = CHAPTERS.map((title, number) => ({ number, title, done: known(number) === "done" }));
  const stops = pages.map((page) => ({
    ...page,
    state: !ready.includes(page.number) ? "planned" as const : page.done ? "done" as const : known(page.number) === "in-progress" ? "progress" as const : "open" as const,
  }));
  root.append(route(stops, onArrive));
  root.insertAdjacentHTML("beforeend", passport(pages) + glossary());
  return root;
}
