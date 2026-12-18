import "./Parrot.css";

export const PARROT_MOODS = {
  calm: "спокійний",
  checking: "перевіряє лист",
  approves: "схвалює",
  stops: "зупиняє",
} as const;
export type ParrotMood = keyof typeof PARROT_MOODS;

const eye = (x: number, happy: boolean) =>
  happy
    ? `<path d="M${x - 16} 150 q16 -22 32 0" class="stroke"/>`
    : `<g class="parrot-eye"><circle cx="${x}" cy="146" r="22" class="f-white line"/><circle cx="${x}" cy="149" r="12" class="f-line"/><circle cx="${x + 4}" cy="144" r="4" class="f-white"/></g>`;

const EXTRAS: Record<ParrotMood, string> = {
  calm: "",
  checking: `<g class="parrot-glass"><path d="M296 298 l34 46" class="handle"/><circle cx="272" cy="262" r="44" class="glass line"/></g>`,
  approves: `<g class="parrot-badge"><circle cx="330" cy="110" r="34" class="f-ok line"/><path d="M314 111 l12 13 l22 -26" class="mark-ok"/></g>`,
  stops: `<g class="parrot-badge"><circle cx="330" cy="110" r="34" class="f-oops line"/><path d="M330 90 v24 M330 128 v2" class="mark-oops"/></g>`,
};

/** Папуга-Компілятор. Настрій видно з форми значка, а не лише з кольору. */
export function parrotSvg(mood: ParrotMood = "calm"): string {
  const happy = mood === "approves";
  return `
<svg class="parrot" data-mood="${mood}" viewBox="0 0 400 450" role="img" aria-label="Папуга-Компілятор ${PARROT_MOODS[mood]}">
  <ellipse cx="200" cy="428" rx="110" ry="14" class="parrot-ground"/>
  <g class="parrot-all">
    <path d="M160 350 L112 436 L156 420 L170 444 L214 360 Z" class="f-wing line"/>
    <path d="M200 70 C290 70 308 160 304 250 C302 340 262 396 200 396 C138 396 98 340 96 250 C92 160 110 70 200 70 Z" class="f-body line"/>
    <path d="M200 220 C254 220 262 300 248 344 C236 378 222 388 200 388 C178 388 164 378 152 344 C138 300 146 220 200 220 Z" class="f-belly"/>
    <g class="parrot-crest"><path d="M190 76 C168 40 176 16 196 12 C190 34 204 48 210 72 Z M208 72 C214 36 240 24 262 34 C236 40 230 58 228 80 Z" class="f-crest line"/></g>
    <path d="M104 214 C60 250 66 322 114 352 C140 316 142 258 128 218 Z" class="f-wing line parrot-wing-left"/>
    <path d="M296 214 C340 250 334 322 286 352 C260 316 258 258 272 218 Z" class="f-wing line parrot-wing-right"/>
    ${eye(158, happy)}${eye(242, happy)}
    <path d="M200 160 C236 160 246 184 232 208 C222 228 208 244 196 250 C200 232 194 226 184 222 C164 210 164 160 200 160 Z" class="f-beak line"/>
    <path d="M178 196 q24 14 52 6" class="stroke thin"/>
    <path d="M168 394 v26 m-16 4 l16 -8 l16 8 M232 394 v26 m-16 4 l16 -8 l16 8" class="stroke thin"/>
  </g>
  ${EXTRAS[mood]}
</svg>`;
}
