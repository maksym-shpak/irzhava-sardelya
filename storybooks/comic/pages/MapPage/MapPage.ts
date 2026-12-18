import { CHAPTERS } from "../../blocks/chapters.ts";
import { glossary } from "../../blocks/Glossary/Glossary.ts";
import { passport } from "../../blocks/Passport/Passport.ts";
import { route } from "../../blocks/Route/Route.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { sardelyaSvg } from "../../primitives/Sardelya/Sardelya.ts";
import "./MapPage.css";

/** Глави, які вже можна пройти. */
const READY = [0];

/** Мапа нічого не зберігає: доставлені глави передає той, хто її показує. */
export function mapPage(done: number[] = [], onArrive?: (number: number) => void): HTMLElement {
  const root = document.createElement("main");
  root.className = "map";
  root.innerHTML = `
    <h1>Космічна пошта</h1>
    <div class="map-hello">
      <div class="map-cat">${sardelyaSvg(done.length ? "happy" : "calm")}</div>
      ${bubble("cat", done.length ? "Перший лист доставлено! Дякую, напарнице." : "Напарнице, торкнися планети з прапорцем — і летимо!")}
    </div>`;
  const pages = CHAPTERS.map((title, number) => ({ number, title, done: done.includes(number) }));
  root.append(route(pages.map((page) => ({ ...page, state: page.done ? "done" : READY.includes(page.number) ? "open" : "planned" })), onArrive));
  root.insertAdjacentHTML("beforeend", passport(pages) + glossary());
  return root;
}
