import { escapeHtml } from "../../primitives/html.ts";
import { stamp } from "../../primitives/Stamp/Stamp.ts";
import "./Passport.css";

export type Page = { number: number; title: string; done: boolean };

/** Паспорт мандрівниці: місце під кожну планету, штамп — лише за доставлену. */
export function passport(pages: Page[]): string {
  const done = pages.filter((page) => page.done).length;
  return `
<section class="passport">
  <h2>Паспорт мандрівниці</h2>
  <p>${done ? `Доставлено листів: ${done} з ${pages.length}` : "Штампів ще немає. Достав перший лист — і тут з'явиться штамп!"}</p>
  <ol>${pages.map((page) => `
    <li>
      ${page.done ? stamp(page.number, page.title) : `<span class="passport-slot" aria-hidden="true">${page.number}</span>`}
      <b>${escapeHtml(page.title)}</b>
      <span>${page.done ? "Доставлено" : "Ще чекає"}</span>
    </li>`).join("")}
  </ol>
</section>`;
}
