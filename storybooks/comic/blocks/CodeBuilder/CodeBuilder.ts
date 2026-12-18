import { bubble } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { escapeHtml } from "../../primitives/html.ts";
import { parrotSvg, type ParrotMood } from "../../primitives/Parrot/Parrot.ts";
import "./CodeBuilder.css";

/** Рядок коду, який можна покласти в програму: він або щось показує, або має помилку. */
export type CodeBlock = { id: string; code: string } & ({ output: string } | { error: string });
export type Task = { goal: string; blocks: CodeBlock[]; expected: string[] };

/** «Склади лист»: дотик кладе рядок у програму, повторний — повертає. Перевіряє Папуга. Виконання лише зображене. */
export function codeBuilder(task: Task, onSolved?: () => void, onChecked?: () => void): HTMLElement {
  const root = document.createElement("section");
  root.className = "builder";
  root.innerHTML = `
    <p class="builder-goal">${escapeHtml(task.goal)}</p>
    <div class="builder-code" role="group" aria-label="Твоя програма"><code>fn main() {</code><ol></ol><code>}</code></div>
    <div class="builder-tray" role="group" aria-label="Рядки, з яких можна складати"></div>
    <div class="builder-actions">${button("Спочатку", "secondary")}${button("Перевірити")}</div>
    <div class="builder-result" aria-live="polite" tabindex="-1"></div>`;
  const [reset, check] = root.querySelectorAll<HTMLButtonElement>(".builder-actions button") as unknown as [HTMLButtonElement, HTMLButtonElement];
  const program = root.querySelector("ol")!;
  const tray = root.querySelector(".builder-tray")!;
  const result = root.querySelector<HTMLElement>(".builder-result")!;
  let chosen: CodeBlock[] = [];

  function line(block: CodeBlock, inProgram: boolean) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "builder-line";
    element.textContent = block.code;
    element.dataset.id = block.id;
    element.setAttribute("aria-label", `${inProgram ? "Прибрати" : "Додати"} рядок: ${block.code}`);
    element.addEventListener("click", () => {
      chosen = inProgram ? chosen.filter((other) => other !== block) : [...chosen, block];
      result.innerHTML = "";
      render();
      // Рядок перебудовано в іншому місці: фокус іде саме до нього.
      root.querySelector<HTMLElement>(`.builder-line[data-id="${block.id}"]`)?.focus();
    });
    return element;
  }

  function render() {
    program.replaceChildren(...chosen.map((block) => { const item = document.createElement("li"); item.append(line(block, true)); return item; }));
    if (!chosen.length) program.innerHTML = `<li class="builder-empty">Торкнися рядка внизу</li>`;
    tray.replaceChildren(...task.blocks.filter((block) => !chosen.includes(block)).map((block) => line(block, false)));
    check.disabled = !chosen.length;
    reset.disabled = !chosen.length;
  }

  function verdict(mood: ParrotMood, say: string, screen: string[] | null, ok: boolean) {
    result.innerHTML = `
      <div class="builder-judge"><div class="builder-parrot">${parrotSvg(mood)}</div>${bubble("parrot", say)}</div>
      ${screen ? `<pre class="builder-screen" role="group" aria-label="Екран">${screen.map((text, i) => `<span style="--i: ${i}">${escapeHtml(text)}</span>`).join("")}</pre>` : ""}
      <p class="builder-verdict" data-ok="${ok}">${ok ? "✓ Вірно!" : "↻ Ще не те — спробуй ще"}</p>`;
    result.focus();
  }

  check.addEventListener("click", () => {
    // Будь-яка перевірка рахується спробою: правильність не обов’язкова, щоб іти далі.
    onChecked?.();
    const broken = chosen.find((block) => "error" in block);
    if (broken && "error" in broken) { verdict("stops", broken.error, null, false); return; }
    const screen = chosen.flatMap((block) => ("output" in block ? [block.output] : []));
    const ok = screen.length === task.expected.length && screen.every((text, i) => text === task.expected[i]);
    verdict(ok ? "approves" : "checking", ok ? "Чудовий лист! Відправляємо." : "Помилок немає, але на екрані вийшло не те. Глянь на порядок.", screen, ok);
    if (ok) onSolved?.();
  });
  reset.addEventListener("click", () => {
    chosen = [];
    result.innerHTML = "";
    render();
    // «Спочатку» і «Перевірити» стали вимкненими: фокус іде до першого рядка набору.
    tray.querySelector<HTMLElement>("button")?.focus();
  });
  render();
  return root;
}
