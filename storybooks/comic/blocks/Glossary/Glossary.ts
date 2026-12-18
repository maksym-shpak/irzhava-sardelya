import { TERMS } from "../../primitives/Term/Term.ts";
import "./Glossary.css";

/** Усі слова словничка на одній сторінці. */
export function glossary(): string {
  return `
<section class="glossary">
  <h2>Словничок листоноші</h2>
  <dl>${Object.values(TERMS).map(({ word, text, picture }) => `
    <div>${picture()}<dt>${word}</dt><dd>${text}</dd></div>`).join("")}
  </dl>
</section>`;
}
