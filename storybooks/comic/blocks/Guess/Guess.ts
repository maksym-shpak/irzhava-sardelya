import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { sardelyaSvg, type Mood } from "../../primitives/Sardelya/Sardelya.ts";
import "./Guess.css";

export type Choice = { id: string; label: string; explain: string };
export type Question = { question: string; code?: string; choices: Choice[]; correct: string; screen: string[]; after?: string };

/** «Здогадка»: спершу читачка вгадує, потім бачить, що сталося насправді. Спроб скільки завгодно. */
export function guess(task: Question, onAnswer?: (right: boolean) => void): HTMLElement {
  const root = document.createElement("section");
  root.className = "guess";
  root.innerHTML = `
    <div class="guess-head"><div class="guess-cat"></div><p class="guess-question">${escapeHtml(task.question)}</p></div>
    ${task.code ? `<pre class="guess-code" role="group" aria-label="Програма"><code>${escapeHtml(task.code)}</code></pre>` : ""}
    <div class="guess-choices" role="group" aria-label="Твоя здогадка"></div>
    <div class="guess-answer" aria-live="polite" tabindex="-1"></div>`;
  const cat = root.querySelector(".guess-cat")!;
  const choices = root.querySelector(".guess-choices")!;
  const answer = root.querySelector(".guess-answer")!;
  const mood = (value: Mood) => { cat.innerHTML = sardelyaSvg(value); };

  const buttons = task.choices.map((choice) => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "guess-choice";
    element.textContent = choice.label;
    element.addEventListener("click", () => {
      const right = choice.id === task.correct;
      buttons.forEach((other) => { other.disabled = true; });
      element.dataset.chosen = "";
      element.textContent = `Обрано: ${choice.label}`;
      // Помилка викликає в Сарделі цікавість, а не страх.
      mood(right ? "happy" : "surprised");
      answer.innerHTML = `
        <p class="guess-verdict" data-ok="${right}">${right ? "✓ Вірно!" : "↻ Ще не те, але спроба чудова"}</p>
        <p>${escapeHtml(choice.explain)}</p>
        <b>Що на екрані:</b>
        <pre class="guess-screen">${task.screen.map((line, i) => `<span style="--i: ${i}">${escapeHtml(line)}</span>`).join("")}</pre>
        ${task.after ? `<p>${escapeHtml(task.after)}</p>` : ""}
        ${button("Спробувати ще", "secondary")}`;
      answer.querySelector("button")!.addEventListener("click", () => {
        answer.innerHTML = "";
        mood("calm");
        buttons.forEach((other, i) => { other.disabled = false; delete other.dataset.chosen; other.textContent = task.choices[i]!.label; });
        buttons[0]!.focus();
      });
      // Вибрана кнопка тепер вимкнена, тож фокус іде до пояснення.
      (answer as HTMLElement).focus();
      onAnswer?.(right);
    });
    return element;
  });
  choices.append(...buttons);
  mood("calm");
  return root;
}
