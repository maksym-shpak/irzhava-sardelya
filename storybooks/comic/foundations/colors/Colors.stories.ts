import type { Meta, StoryObj } from "@storybook/html-vite";
import { contrast, GROUPS, PAIRS, VALUES } from "./palette.ts";
import "./colors.css";

const meta: Meta = { title: "Основи/Кольори" };
export default meta;

const scene = `
  <section class="scene">
    <h2>Зоряна карамель</h2>
    <div class="scene-sky" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<span style="background: var(--color-planet-${n})"></span>`).join("")}</div>
    <div class="scene-card">
      <p class="scene-bubble" style="background: var(--color-voice-cat)"><b>Сарделя</b> Напарнице, нам прийшов лист!</p>
      <p class="scene-bubble" style="background: var(--color-voice-parrot)"><b>Папуга</b> Спершу я його перевірю.</p>
      <pre class="scene-code"><span style="color: var(--color-code-word)">println!</span>(<span style="color: var(--color-code-string)">"Мяу!"</span>);</pre>
      <p class="scene-ok">✓ Вірно</p>
      <p class="scene-oops">↻ Ще не те — спробуй ще</p>
      <div class="scene-actions">
        <button type="button" class="scene-primary">Відправити</button>
        <button type="button" class="scene-secondary">Назад</button>
        <a href="#glossary">Словничок</a>
      </div>
    </div>
  </section>`;

export const Sample: StoryObj = {
  name: "Приклад",
  render: () => `<div class="fnd fnd-sample">${scene}</div>`,
};

export const Swatches: StoryObj = {
  name: "Палітра",
  render: () => `<div class="fnd">${GROUPS.map((group) => `
    <section class="fnd-group">
      <h2>${group.title}</h2>
      <p>${group.note}</p>
      <div class="fnd-columns">
        <div>
          ${group.names.map((name) => `
            <div class="fnd-swatch">
              <i style="background: ${VALUES.get(name)}"></i>
              <code>${name}</code>
              <code>${VALUES.get(name)}</code>
            </div>`).join("")}
        </div>
      </div>
    </section>`).join("")}</div>`,
};

function cell(foreground: string, background: string, needed: number) {
  const ratio = contrast(foreground, background);
  const passes = ratio !== null && ratio >= needed;
  return `<td class="${passes ? "pass" : "fail"}">${ratio === null ? "немає" : `${ratio.toFixed(2)} ${passes ? "достатньо" : "МАЛО"}`}</td>`;
}

export const Contrast: StoryObj = {
  name: "Контраст",
  render: () => `<div class="fnd"><table class="fnd-contrast">
    <thead><tr><th>Текст</th><th>Тло</th><th>Треба</th><th>Контраст</th></tr></thead>
    <tbody>${PAIRS.map(([foreground, background, needed]) => `
      <tr><td><code>${foreground}</code></td><td><code>${background}</code></td><td>${needed}:1</td>${cell(foreground, background, needed)}</tr>`).join("")}
    </tbody></table></div>`,
};
