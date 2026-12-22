import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { cardTable, HINTS, type Hint } from "../../primitives/Cards/Cards.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { vorozhkaSvg, type VorozhkaMood } from "../../primitives/Vorozhka/Vorozhka.ts";
import "./NameNumber.css";

export type NameTask = {
  /** Завдання словами Сарделі. */
  goal: string;
  /** Підказка до першого вибору. */
  idle: string;
  secret: number;
  numbers: number[];
  /** Репліка Кота на кожне число. */
  replies: Record<number, string>;
};

const ADVICE: Record<Hint, string> = { higher: "Назви число більше за", lower: "Назви число менше за", got: "" };

/** Підказка для названого числа: так програма й порівнює його із загаданим. */
const hintFor = (guess: number, secret: number): Hint => (guess < secret ? "higher" : guess > secret ? "lower" : "got");

/**
 * «Назви число»: кожне число дає свою підказку, вибір можна повторювати, збіг завершує раунд, «Зіграти ще» починає знову.
 * `onWon` викликається при першому збігу (відкриває «Далі»). Нічого не зберігається.
 */
export function nameNumber(task: NameTask, onWon?: () => void): HTMLElement {
  const { secret, numbers } = task;
  const root = document.createElement("section");
  root.className = "name";
  root.innerHTML = `
    ${bubble("cat", task.goal)}
    <div class="name-view"><div class="name-oracle"></div><div class="name-table"></div></div>
    <div class="name-picks" role="group" aria-label="Назви число">${numbers.map((n) => `
      <button type="button" class="button name-pick" data-kind="secondary" data-n="${n}"><b>${n}</b><small>назвати ${n}</small><span class="name-lock">🔒 недоступно</span></button>`).join("")}</div>
    <div class="name-live" aria-live="polite"></div>
    <ul class="name-history" aria-label="Раніше названі числа"></ul>
    <div class="name-again" hidden>${button("Зіграти ще")}</div>`;
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const picks = [...root.querySelectorAll<HTMLButtonElement>(".name-pick")];
  const again = find(".name-again button") as HTMLButtonElement;
  let missed: { guess: number; hint: Hint }[] = [];
  let won = false;

  function draw(mood: VorozhkaMood, table: Parameters<typeof cardTable>[0]) {
    find(".name-oracle").innerHTML = vorozhkaSvg(mood);
    find(".name-table").innerHTML = cardTable(table);
  }

  function history() {
    find(".name-history").innerHTML = missed
      .map(({ guess, hint }) => `<li data-hint="${hint}"><b>${guess}</b> — ${HINTS[hint]}</li>`).join("");
  }

  function start() {
    missed = [];
    won = false;
    draw("calm", {});
    history();
    find(".name-live").innerHTML = `<p class="name-hint">${escapeHtml(task.idle)}</p>`;
    picks.forEach((pick) => { pick.disabled = false; });
    find(".name-again").hidden = true;
  }

  function choose(guess: number) {
    const hint = hintFor(guess, secret);
    if (hint !== "got") missed.push({ guess, hint });
    won = hint === "got";
    draw(won ? "happy" : "cheer", { secret: won ? "open" : "closed", secretValue: secret, guess, hint });
    history();
    // Окремий рядок для читача екрана: число, підказка й що робити далі, без дублювання малюнка.
    const spoken = `Назвала ${guess}. ${hint === "got" ? "Результат" : "Підказка"}: ${HINTS[hint]}.${hint === "got" ? ` Загадане число — ${secret}.` : ` ${ADVICE[hint]} ${guess}.`}`;
    find(".name-live").innerHTML = `${bubble("oracle", task.replies[guess] ?? "")}<span class="name-sr">${escapeHtml(spoken)}</span>`;
    if (won) {
      picks.forEach((pick) => { pick.disabled = true; });
      find(".name-again").hidden = false;
      onWon?.();
    }
  }

  picks.forEach((pick) => pick.addEventListener("click", () => choose(Number(pick.dataset.n))));
  again.addEventListener("click", () => { start(); picks[0]!.focus(); });
  start();
  return root;
}
