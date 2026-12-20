import "./Kryhta.css";

export const KRYHTA_MOODS = {
  calm: "спокійний",
  happy: "радіє",
  surprised: "дивується",
  proud: "задоволено мружиться",
} as const;
export type KryhtaMood = keyof typeof KRYHTA_MOODS;

const HEAD = "M200 74 C278 74 338 118 338 180 C338 244 282 278 200 278 C118 278 62 244 62 180 C62 118 122 74 200 74 Z";
const BODY = "M200 236 C256 236 288 298 292 362 C296 408 258 424 200 424 C142 424 104 408 108 362 C112 298 144 236 200 236 Z";

const TAILS: Record<KryhtaMood, string> = {
  calm: "M278 394 C330 412 364 420 368 384",
  happy: "M278 382 C356 372 338 290 360 228",
  surprised: "M280 372 C352 356 318 296 364 262",
  proud: "M278 392 C344 410 380 376 346 340",
};

const openEye = (x: number, pupil: number) => `
  <g class="kryhta-eye">
    <circle cx="${x}" cy="172" r="21" class="f-white line-thin"/>
    <circle cx="${x}" cy="174" r="${pupil}" class="f-line"/>
    <circle cx="${x + 5}" cy="168" r="4" class="f-white"/>
  </g>`;
const arcEye = (x: number, bend: number) => `<path d="M${x - 22} 176 q22 ${bend} 44 0" class="stroke"/>`;

const EYES: Record<KryhtaMood, string> = {
  calm: openEye(142, 11) + openEye(258, 11),
  happy: arcEye(142, -26) + arcEye(258, -26),
  surprised: openEye(142, 15) + openEye(258, 15),
  proud: arcEye(142, 16) + arcEye(258, 16),
};

const MOUTHS: Record<KryhtaMood, string> = {
  calm: `<path d="M200 222 q-4 14 -22 8 M200 222 q4 14 22 8" class="stroke thin"/>`,
  happy: `<path d="M176 226 Q200 232 224 226 Q218 260 200 260 Q182 260 176 226 Z" class="f-line line"/><path d="M188 251 q12 -10 24 0 q-12 12 -24 0 Z" class="f-nose"/>`,
  surprised: `<ellipse cx="200" cy="240" rx="11" ry="14" class="f-line"/>`,
  proud: `<path d="M174 226 q13 15 26 -1 q13 16 26 1" class="stroke thin"/>`,
};

const ear = (side: "left" | "right") => `
  <g class="kryhta-ear kryhta-ear-${side}" ${side === "right" ? 'transform="translate(400 0) scale(-1 1)"' : ""}>
    <g class="kryhta-ear-flap">
      <path d="M80 148 C70 100 78 56 92 48 C112 50 150 74 170 92 Z" class="f-fur line"/>
      <path d="M96 118 C92 96 94 76 100 72 C112 78 128 88 140 100 Z" class="f-nose"/>
    </g>
  </g>`;

const paw = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="18" class="f-muzzle line"/>`;

/** Лапа від плеча до долоні: спершу товстий контур, поверх нього шерсть. */
const arm = (d: string) => `<path d="${d}" class="arm-line"/><path d="${d}" class="arm-fur"/>`;

let instances = 0;

/** Крихта, кіт-кухар планети Мисок. Свої фарби — `--color-kryhta-*`, контур і білки спільні з Сарделею. */
export function kryhtaSvg(mood: KryhtaMood = "calm"): string {
  const id = `kryhta-${++instances}`;
  const tail = TAILS[mood];
  // Задоволений Крихта складає лапки на фартусі, в інших настроях вони опущені.
  const paws = mood === "proud"
    ? arm("M142 286 C118 326 146 330 180 300") + arm("M258 286 C282 326 254 330 220 300") + paw(184, 296) + paw(216, 296)
    : arm("M150 280 C126 294 118 314 122 336") + arm("M250 280 C274 294 282 314 278 336") + paw(124, 340) + paw(276, 340);
  return `
<svg class="kryhta" data-mood="${mood}" viewBox="0 0 400 450" role="img" aria-label="Крихта ${KRYHTA_MOODS[mood]}">
  <defs><clipPath id="${id}-head"><path d="${HEAD}"/></clipPath></defs>
  <ellipse cx="200" cy="428" rx="120" ry="14" class="kryhta-ground"/>
  <g class="kryhta-all">
    <g class="kryhta-tail">
      <path d="${tail}" class="tail-line"/>
      <path d="${tail}" class="tail-fur"/>
    </g>
    <g class="kryhta-body">
      <path d="${BODY}" class="f-fur line"/>
      <ellipse cx="160" cy="420" rx="30" ry="14" class="f-muzzle line"/>
      <ellipse cx="240" cy="420" rx="30" ry="14" class="f-muzzle line"/>
      <path d="M164 268 L150 312 C140 318 132 330 130 346 L124 404 C170 420 230 420 276 404 L270 346 C268 330 260 318 250 312 L236 268 Z" class="f-apron line"/>
      <path d="M232 352 l8 -36 l12 3 l-8 36 Z" class="f-pencil line-thin"/>
      <path d="M182 354 l-4 -30 l38 -5 l4 32 Z" class="f-white line-thin"/>
      <path d="M186 334 l24 -3 M188 343 l18 -2" class="stroke hair"/>
      <path d="M160 348 h96 v26 q0 20 -20 20 h-56 q-20 0 -20 -20 Z" class="f-pocket line"/>
    </g>
    <g class="kryhta-head">
      ${ear("left")}${ear("right")}
      <path d="${HEAD}" class="f-fur"/>
      <g clip-path="url(#${id}-head)">
        <path d="M200 76 v36 M168 80 q2 18 12 30 M232 80 q-2 18 -12 30 M62 182 h30 M338 182 h-30" class="stripes"/>
        <ellipse cx="200" cy="238" rx="74" ry="46" class="f-muzzle"/>
      </g>
      <path d="${HEAD}" class="outline"/>
      <g class="kryhta-face">
        <ellipse cx="98" cy="222" rx="17" ry="10" class="blush"/><ellipse cx="302" cy="222" rx="17" ry="10" class="blush"/>
        ${EYES[mood]}
        <g class="kryhta-glasses">
          <circle cx="142" cy="172" r="40" class="lens"/><circle cx="258" cy="172" r="40" class="lens"/>
          <path d="M182 168 q18 -14 36 0 M102 166 l-38 -8 M298 166 l38 -8" class="stroke"/>
        </g>
        <path d="M186 204 q14 -16 28 0 q-6 12 -14 12 q-8 0 -14 -12 Z" class="f-nose line-thin"/>
        ${MOUTHS[mood]}
        <path d="M118 234 l-60 -4 M120 248 l-54 14 M282 234 l60 -4 M280 248 l54 14" class="stroke whisker"/>
      </g>
    </g>
    <g class="kryhta-paws">${paws}</g>
  </g>
</svg>`;
}
