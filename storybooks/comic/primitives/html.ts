/** Текст, який вставляється в розмітку, не повинен ставати розміткою. */
export const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]!);

/** Ряд прикладів для сторінки сторій. */
export const gallery = (items: string[], min = 220) =>
  `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(${min}px, 1fr)); gap: 32px; align-items: start; padding: 24px">${items.join("")}</div>`;

export const figure = (content: string, caption: string) =>
  `<figure style="margin: 0; text-align: center">${content}<figcaption>${caption}</figcaption></figure>`;
