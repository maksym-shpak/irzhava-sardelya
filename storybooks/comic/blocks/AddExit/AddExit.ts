import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { attemptCard } from "../../primitives/Cards/Cards.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { parrotSvg, type ParrotMood } from "../../primitives/Parrot/Parrot.ts";
import { vorozhkaSvg, type VorozhkaMood } from "../../primitives/Vorozhka/Vorozhka.ts";
import "./AddExit.css";

export type ExitTask = {
  goal: string; hint: string;
  /** Вивід програми з break: усі шість рядків. */
  output: string[];
  /** Початок виводу без break: програма його не закінчує. */
  loopOutput: string[];
  /** Підпис про скорочення: це не вивід програми. */
  cut: string; advice: string; praise: string;
};

const CODE = (withBreak: boolean) => [
  "fn main() {",
  "    let secret = 7;",
  "    let mut guess = 5;",
  "    loop {",
  `        println!("Guess: {guess}");`,
  "        if guess < secret {",
  `            println!("Більше!");`,
  "            guess = guess + 1;",
  "        } else {",
  `            println!("Вгадала!");`,
  ...(withBreak ? ["            <mark>break;</mark>"] : []),
  "        }",
  "    }",
  "}",
];

/**
 * «Додай вихід»: читачка додає чи прибирає `break` і перевіряє всю програму. Папуга схвалює обидві (збірка проходить),
 * різниця в тому, чи завершується програма. Виконання лише зображене: показ без `break` скінченний.
 * `onChecked` — після будь-якої перевірки, `onSolved` — після перевірки з `break`.
 */
export function addExit(task: ExitTask, onSolved?: () => void, onChecked?: () => void): HTMLElement {
  const root = document.createElement("section");
  root.className = "exit";
  root.innerHTML = `
    ${bubble("cat", task.goal)}
    <div class="exit-desk">
      <div class="exit-program">
        <pre class="exit-code" role="group" aria-label="Твоя програма"><code></code></pre>
        <div class="exit-actions">${button("Додати break", "secondary")}${button("Прибрати break", "secondary", true)}${button("Перевірити")}</div>
      </div>
      <div class="exit-view"><div class="exit-oracle"></div><div class="exit-card"></div><div class="exit-parrot"></div></div>
    </div>
    <div class="exit-result" aria-live="polite"></div>`;
  const [add, remove, check] = root.querySelectorAll<HTMLButtonElement>(".exit-actions button") as unknown as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const result = find(".exit-result");
  let hasBreak = false;

  const parrot = (mood: ParrotMood) => { find(".exit-parrot").innerHTML = parrotSvg(mood); };
  const oracle = (mood: VorozhkaMood) => { find(".exit-oracle").innerHTML = vorozhkaSvg(mood); };
  const card = (html: string, caption = "") => { find(".exit-card").innerHTML = html + (caption ? `<p class="exit-caption">${escapeHtml(caption)}</p>` : ""); };
  const lines = (items: string[]) => items.map((line, i) => `<span style="--i: ${i}">${escapeHtml(line)}</span>`).join("");

  /** Стан до перевірки: кожна зміна програми стирає попередній результат і повертає картку на 5. */
  function reset() {
    find("code").innerHTML = CODE(hasBreak).map((line) => (line.includes("<mark>") ? line : escapeHtml(line))).join("\n");
    parrot("checking");
    oracle("calm");
    card(attemptCard(5));
    result.innerHTML = `<p class="exit-hint">${escapeHtml(task.hint)}</p>`;
  }

  function toggle(value: boolean) {
    hasBreak = value;
    add.disabled = value;
    remove.disabled = !value;
    reset();
    (value ? remove : add).focus();
  }

  add.addEventListener("click", () => toggle(true));
  remove.addEventListener("click", () => toggle(false));
  check.addEventListener("click", () => {
    onChecked?.();
    parrot("approves");
    if (hasBreak) {
      oracle("happy");
      // Картка проходить 5, 6, 7 і лишається на 7; без руху видно одразу 7.
      find(".exit-card").innerHTML = `<div class="exit-seq">${[5, 6, 7].map((n) => `<div data-n="${n}">${attemptCard(n)}</div>`).join("")}</div><p class="exit-caption">спроба: 7, цикл завершився</p>`;
      result.innerHTML = `<p class="exit-verdict" data-ok="true">✓ Папуга схвалив лист, цикл завершився</p>
        <pre class="exit-screen" role="group" aria-label="Екран">${lines(task.output)}</pre>
        ${bubble("parrot", task.praise)}`;
      onSolved?.();
    } else {
      oracle("calm");
      card(attemptCard(7), "спроба: 7, вгадала — і знову те саме");
      result.innerHTML = `<p class="exit-verdict" data-ok="false">↻ Папуга схвалив лист, але вихід не вказано</p>
        <pre class="exit-screen" role="group" aria-label="Початок виводу">${lines(task.loopOutput)}</pre>
        <p class="exit-cut">${escapeHtml(task.cut)}</p>
        ${bubble("parrot", task.advice)}`;
    }
  });
  reset();
  return root;
}
