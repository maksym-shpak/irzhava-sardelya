import { bowl } from "../../primitives/Bowl/Bowl.ts";
import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { parrotSvg, type ParrotMood } from "../../primitives/Parrot/Parrot.ts";
import "./AllowChange.css";

export type AllowTask = {
  goal: string; name: string; from: number; to: number; hint: string;
  diagnostic: string[]; translation: string[]; advice: string; praise: string; output: string[];
};

/**
 * «Дозволь змінювати»: читачка додає чи прибирає `mut` і перевіряє всю програму. Важить зв'язок оголошення з
 * наступним присвоєнням, а не окремі рядки. Виконання лише зображене.
 * `onChecked` — після будь-якої перевірки, `onSolved` — після перевірки з `mut`.
 */
export function allowChange(task: AllowTask, onSolved?: () => void, onChecked?: () => void): HTMLElement {
  const { name, from, to } = task;
  const root = document.createElement("section");
  root.className = "allow";
  root.innerHTML = `
    ${bubble("cat", task.goal)}
    <div class="allow-desk">
      <div class="allow-program">
        <pre class="allow-code" role="group" aria-label="Твоя програма"><code></code></pre>
        <div class="allow-actions">${button("Додати mut", "secondary")}${button("Прибрати mut", "secondary", true)}${button("Перевірити")}</div>
      </div>
      <div class="allow-view"><div class="allow-bowl"></div><div class="allow-parrot"></div></div>
    </div>
    <div class="allow-result" aria-live="polite"></div>`;
  const [add, remove, check] = root.querySelectorAll<HTMLButtonElement>(".allow-actions button") as unknown as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const code = find("code");
  const result = find(".allow-result");
  let mutable = false;
  let checked = false;

  const parrot = (mood: ParrotMood) => { find(".allow-parrot").innerHTML = parrotSvg(mood); };

  /** Стан до перевірки. Після першої перевірки старий запис на лічильнику вже «не оновлено». */
  function reset() {
    code.innerHTML = [
      "fn main() {",
      `    let ${mutable ? "<mark>mut </mark>" : ""}${name} = ${from};`,
      `    println!("Цукерок: {${name}}");`,
      `    ${name} = ${to};`,
      `    println!("Цукерок: {${name}}");`,
      "}",
    ].join("\n");
    find(".allow-bowl").innerHTML = bowl({ value: from, name, sealed: !mutable, state: checked ? "stale" : "plain" });
    parrot("checking");
    result.innerHTML = `<p class="allow-hint">${escapeHtml(task.hint)}</p>`;
  }

  function toggle(value: boolean) {
    mutable = value;
    add.disabled = value;
    remove.disabled = !value;
    reset();
    (value ? remove : add).focus();
  }

  add.addEventListener("click", () => toggle(true));
  remove.addEventListener("click", () => toggle(false));
  check.addEventListener("click", () => {
    checked = true;
    onChecked?.();
    parrot(mutable ? "approves" : "stops");
    find(".allow-bowl").innerHTML = mutable
      ? bowl({ value: to, name, state: "updated" })
      : bowl({ value: from, name, sealed: true, state: "stale" });
    const lines = (items: string[]) => items.map((line, i) => `<span style="--i: ${i}">${escapeHtml(line)}</span>`).join("");
    result.innerHTML = mutable
      ? `<p class="allow-verdict" data-ok="true">✓ Папуга схвалив лист</p>
         <pre class="allow-screen" role="group" aria-label="Екран">${lines(task.output)}</pre>
         ${bubble("parrot", task.praise)}`
      : `<p class="allow-verdict" data-ok="false">↻ Папуга зупинив запуск</p>
         <pre class="allow-error" role="group" aria-label="Повідомлення компілятора" tabindex="0" lang="en">${escapeHtml(task.diagnostic.join("\n"))}</pre>
         <b>Українською:</b>
         <ul>${task.translation.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
         <p><b>Програма не запустилась. Виводу немає.</b></p>
         ${bubble("parrot", task.advice)}`;
    if (mutable) onSolved?.();
  });
  reset();
  return root;
}
