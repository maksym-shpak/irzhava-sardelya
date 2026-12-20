import { TERMS, type TermId } from "../../primitives/Term/Term.ts";
import "./Glossary.css";

/** Слова готових глав. Слова глави 1 додаються, коли вона стане доступною. */
const READY: TermId[] = ["program", "compiler", "terminal", "cargo", "macro"];

/** Усі слова словничка на одній сторінці. */
export function glossary(): string {
  return `
<section class="glossary">
  <h2>Словничок листоноші</h2>
  <dl>${READY.map((id) => TERMS[id]).map(({ word, text, picture }) => `
    <div>${picture()}<dt>${word}</dt><dd>${text}</dd></div>`).join("")}
  </dl>
</section>`;
}
