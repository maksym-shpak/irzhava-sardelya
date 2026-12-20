import "./ReadySign.css";

export const READY = { no: "ні", yes: "так" } as const;
export type Ready = keyof typeof READY;

// Стани різняться формою й рамкою картки, значком і словом, а не лише кольором.
const MARKS: Record<Ready, string> = {
  no: `<rect x="62" y="40" width="116" height="60" rx="8" class="sign-card"/><path d="M74 62 l16 16 m0 -16 l-16 16" class="sign-mark"/>`,
  yes: `<rect x="62" y="40" width="116" height="60" rx="30" class="sign-card"/><path d="M72 70 l9 10 l17 -20" class="sign-mark"/>`,
};

/** Пласка тарілка `ready` з однією карткою: значення «так чи ні». */
export function readySign(value: Ready): string {
  return `
<svg class="sign" data-value="${value}" viewBox="0 0 240 156" role="img" aria-label="Тарілка ready, значення ${value === "yes" ? "true" : "false"}: картка «${READY[value]}»">
  <ellipse cx="120" cy="70" rx="112" ry="56" class="sign-rim"/>
  <ellipse cx="120" cy="70" rx="90" ry="42" class="sign-well"/>
  ${MARKS[value]}
  <text x="146" y="70" class="sign-word">${READY[value]}</text>
  <rect x="62" y="116" width="116" height="36" rx="14" class="sign-tag"/>
  <text x="120" y="135" class="sign-name">ready</text>
</svg>`;
}
