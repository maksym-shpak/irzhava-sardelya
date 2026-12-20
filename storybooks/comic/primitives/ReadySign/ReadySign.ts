import "./ReadySign.css";

export const READY = { no: "ні", yes: "так" } as const;
export type Ready = keyof typeof READY;

// Стани різняться формою рамки, значком і словом, а не лише кольором.
const MARKS: Record<Ready, string> = {
  no: `<rect x="30" y="64" width="140" height="116" rx="16" class="sign-box"/><path d="M82 84 l36 36 m0 -36 l-36 36" class="sign-mark"/>`,
  yes: `<circle cx="100" cy="126" r="60" class="sign-box"/><path d="M76 106 l16 18 l32 -36" class="sign-mark"/>`,
};

/** Табличка «Готово»: значення «так чи ні». */
export function readySign(value: Ready): string {
  return `
<svg class="sign" data-value="${value}" viewBox="0 0 200 230" role="img" aria-label="Готово: ${READY[value]}">
  <path d="M100 190 v34 M70 224 h60" class="sign-stand"/>
  <rect x="6" y="6" width="188" height="188" rx="22" class="sign-board"/>
  <text x="100" y="36" class="sign-title">Готово</text>
  ${MARKS[value]}
  <text x="100" y="155" class="sign-value">${READY[value]}</text>
</svg>`;
}
