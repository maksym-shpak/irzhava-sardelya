import { bubble, type Speaker } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { parrotSvg } from "../../primitives/Parrot/Parrot.ts";
import { sardelyaSvg, type Mood } from "../../primitives/Sardelya/Sardelya.ts";
import "./Guess.css";

export type Choice = { id: string; label: string; explain: string };
export type Question = {
  question: string; code?: string; choices: Choice[]; correct: string; screen: string[]; after?: string;
  /** Репліка перед питанням: пояснює новий запис до вибору. */
  lead?: { speaker: Speaker; text: string };
  /** Хто стоїть поряд із питанням. */
  host?: "cat" | "parrot";
  /** Заголовок над результатом, коли це не екран комп'ютера. */
  screenTitle?: string;
  /** Повна програма, яку показують разом із результатом. */
  program?: string;
  /** Помилка компілятора: його вивід, окремо переклад і окремо порада Папуги. */
  error?: { diagnostic: string[]; translation: string[]; advice: string };
  /** Малюнок над варіантами: до вибору й після нього. */
  picture?: (answered: boolean) => string;
};

/** «Здогадка»: спершу читачка вгадує, потім бачить, що сталося насправді. Спроб скільки завгодно. */
export function guess(task: Question, onAnswer?: (right: boolean) => void): HTMLElement {
  const root = document.createElement("section");
  root.className = "guess";
  root.innerHTML = `
    ${task.lead ? bubble(task.lead.speaker, task.lead.text) : ""}
    <div class="guess-head"><div class="guess-cat"></div><p class="guess-question">${escapeHtml(task.question)}</p></div>
    ${task.code ? `<pre class="guess-code" role="group" aria-label="Програма"><code>${escapeHtml(task.code)}</code></pre>` : ""}
    ${task.picture ? `<div class="guess-picture"></div>` : ""}
    <div class="guess-choices" role="group" aria-label="Твоя здогадка"></div>
    <div class="guess-answer" aria-live="polite" tabindex="-1"></div>`;
  const cat = root.querySelector(".guess-cat")!;
  const choices = root.querySelector(".guess-choices")!;
  const answer = root.querySelector(".guess-answer")!;
  const mood = (value: Mood) => {
    // Папуга перевіряє, доки читачка думає, а після вибору схвалює чи зупиняє.
    cat.innerHTML = task.host === "parrot"
      ? parrotSvg(value === "calm" ? "checking" : task.error ? "stops" : "approves")
      : sardelyaSvg(value);
  };
  const picture = (answered: boolean) => { const holder = root.querySelector(".guess-picture"); if (holder) holder.innerHTML = task.picture!(answered); };
  const lines = (items: string[]) => items.map((line, i) => `<span style="--i: ${i}">${escapeHtml(line)}</span>`).join("");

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
        ${task.program ? `<pre class="guess-code" role="group" aria-label="Виправлена програма"><code>${escapeHtml(task.program)}</code></pre>` : ""}
        ${task.screen.length ? `<b>${escapeHtml(task.screenTitle ?? "Що на екрані:")}</b><pre class="guess-screen">${lines(task.screen)}</pre>` : ""}
        ${task.error ? `
          <pre class="guess-code guess-error" role="group" aria-label="Повідомлення компілятора" tabindex="0" lang="en">${escapeHtml(task.error.diagnostic.join("\n"))}</pre>
          <b>Українською:</b>
          <ul>${task.error.translation.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
          ${bubble("parrot", task.error.advice)}` : ""}
        ${task.after ? `<p>${escapeHtml(task.after)}</p>` : ""}
        ${button("Спробувати ще", "secondary")}`;
      answer.querySelector("button")!.addEventListener("click", () => {
        answer.innerHTML = "";
        mood("calm");
        picture(false);
        buttons.forEach((other, i) => { other.disabled = false; delete other.dataset.chosen; other.textContent = task.choices[i]!.label; });
        buttons[0]!.focus();
      });
      // Вибрана кнопка тепер вимкнена, тож фокус іде до пояснення.
      (answer as HTMLElement).focus();
      picture(true);
      onAnswer?.(right);
    });
    return element;
  });
  choices.append(...buttons);
  mood("calm");
  picture(false);
  return root;
}
