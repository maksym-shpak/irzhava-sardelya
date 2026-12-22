import { TERMS, type TermId } from "../../primitives/Term/Term.ts";
import "./Glossary.css";

/** Слова готових глав 0–2; слова глав 1 і 2 — у порядку першої появи. */
const READY: TermId[] = [
  "program", "compiler", "terminal", "cargo", "macro",
  "value", "variable", "let", "assign", "mut", "type", "integer", "boolean",
  "compare", "condition", "if", "else", "elseif", "loop", "break",
];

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
