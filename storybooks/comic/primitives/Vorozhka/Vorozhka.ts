import "./Vorozhka.css";

export const VOROZHKA_MOODS = {
  calm: "спокійний",
  divine: "ворожить",
  cheer: "підбадьорює",
  happy: "радіє",
} as const;
export type VorozhkaMood = keyof typeof VOROZHKA_MOODS;

const HEAD = "M200 128 C256 128 288 160 288 196 C288 236 252 262 200 262 C148 262 112 236 112 196 C112 160 144 128 200 128 Z";
const CLOAK = "M158 256 C132 300 104 360 92 418 C140 436 260 436 308 418 C296 360 268 300 242 256 Z";
const LINING = "M200 268 C197 330 191 384 182 430 L218 430 C209 384 203 330 200 268 Z";

/** П'ятикутна зірка з центром у (x, y): `big` — зовнішній радіус, `small` — внутрішній. */
const star = (x: number, y: number, big: number, small = big * 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 ? small : big;
    const angle = (Math.PI * i) / 5 - Math.PI / 2;
    return `${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" L").replace(/^/, "M") + " Z";

/** Довгий тонкий хвіст із кісточкою на кінці: шлях і місце кісточки. */
const TAILS: Record<VorozhkaMood, { path: string; tip: [number, number] }> = {
  calm: { path: "M250 402 C318 416 366 400 372 352", tip: [372, 344] },
  divine: { path: "M250 400 C330 406 378 372 360 324 C350 296 322 300 328 324", tip: [328, 330] },
  cheer: { path: "M250 400 C326 410 372 368 356 318 C350 300 356 286 364 274", tip: [364, 266] },
  happy: { path: "M250 396 C340 394 356 322 334 264", tip: [332, 256] },
};

const openEye = (x: number, pupil = 5) => `
  <g class="vorozhka-eye">
    <ellipse cx="${x}" cy="190" rx="19" ry="21" class="f-iris line-thin"/>
    <ellipse cx="${x}" cy="191" rx="${pupil}" ry="15" class="f-line"/>
    <circle cx="${x + 6}" cy="183" r="4" class="f-white"/>
  </g>`;
/** Ворожить: повіка прикриває верх ока, погляд загадковий. */
const sleepyEye = (x: number) => `
  <g class="vorozhka-eye">
    <ellipse cx="${x}" cy="192" rx="19" ry="20" class="f-iris line-thin"/>
    <ellipse cx="${x}" cy="194" rx="5" ry="13" class="f-line"/>
    <circle cx="${x + 6}" cy="190" r="3.5" class="f-white"/>
    <path d="M${x - 22} 192 a22 22 0 0 1 44 0 Z" class="f-fur"/>
    <path d="M${x - 21} 192 h42" class="stroke thin"/>
  </g>`;
const arcEye = (x: number) => `<path d="M${x - 20} 196 q20 -26 40 0" class="stroke"/>`;

const EYES: Record<VorozhkaMood, string> = {
  calm: openEye(158) + openEye(242),
  divine: sleepyEye(158) + sleepyEye(242),
  cheer: openEye(158, 7) + openEye(242, 7) + `<path d="M138 166 q18 -12 36 -2 M262 166 q-18 -12 -36 -2" class="stroke thin"/>`,
  happy: arcEye(158) + arcEye(242),
};

const MOUTHS: Record<VorozhkaMood, string> = {
  calm: `<path d="M200 224 q-4 12 -18 8 M200 224 q4 12 18 8" class="stroke thin"/>`,
  divine: `<path d="M176 230 Q204 244 228 222" class="stroke thin"/>`,
  cheer: `<path d="M178 226 Q200 238 222 226 Q218 250 200 250 Q182 250 178 226 Z" class="f-line line-thin"/><path d="M190 244 q10 -8 20 0 q-10 8 -20 0 Z" class="f-nose"/>`,
  happy: `<path d="M170 224 Q200 238 230 224 Q224 260 200 260 Q176 260 170 224 Z" class="f-line line-thin"/><path d="M184 252 q16 -12 32 0 q-16 12 -32 0 Z" class="f-nose"/>`,
};

const ear = (side: "left" | "right") => `
  <g class="vorozhka-ear" ${side === "right" ? 'transform="translate(400 0) scale(-1 1)"' : ""}>
    <g class="vorozhka-ear-flap">
      <path d="M110 180 C90 150 78 116 88 84 C112 90 138 112 152 140 Z" class="f-fur line"/>
      <path d="M110 150 C102 128 98 108 102 98 C116 104 128 116 134 130 Z" class="f-nose"/>
    </g>
  </g>`;

const paw = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="21" ry="17" class="f-muzzle line"/>`;

/** Лапа від плеча до долоні: спершу товстий контур, поверх нього шерсть. */
const arm = (d: string) => `<path d="${d}" class="arm-line"/><path d="${d}" class="arm-fur"/>`;

/** Віяло карток зі шпилькою в долоні: кожну картку повернуто навколо неї. Складене віяло — стос майже під одним кутом. */
const fan = (x: number, y: number, angles: number[]) => `
  <g transform="translate(${x} ${y})"><g class="vorozhka-fan">
    ${angles.map((angle) => `<g transform="rotate(${angle})">
      <rect x="-22" y="-76" width="44" height="76" rx="7" class="f-card line-thin"/>
      <path d="${star(0, -52, 11)}" class="f-lining"/>
    </g>`).join("")}
  </g></g>`;

/** Руки й віяло за настроєм: у кожного свій жест, щоб настрій було видно з пози. */
const GESTURES: Record<VorozhkaMood, string> = {
  calm: arm("M164 286 C142 308 136 338 142 362") + arm("M236 286 C262 306 268 334 262 354")
    + fan(262, 352, [-6, 2, 10]) + paw(142, 368) + paw(262, 358),
  divine: arm("M164 288 C130 292 96 282 72 262") + arm("M236 286 C290 290 322 276 334 252")
    + fan(334, 250, [-20, 0, 20, 40, 60]) + paw(66, 258) + paw(334, 250),
  cheer: arm("M164 290 C128 318 98 324 66 316") + arm("M236 286 C276 284 304 270 318 248")
    + fan(318, 246, [-14, 6, 26, 46]) + paw(60, 316) + paw(318, 246),
  happy: arm("M164 286 C126 270 106 246 100 216") + arm("M236 286 C284 280 316 256 326 230")
    + fan(326, 228, [-18, 2, 22, 42, 62]) + paw(98, 210) + paw(326, 226),
};

let instances = 0;

/** Кіт-ворожка, господар столу з картками: високий вузький силует, конічний капелюх, віяло й хвіст із кісточкою. */
export function vorozhkaSvg(mood: VorozhkaMood = "calm"): string {
  const id = `vorozhka-${++instances}`;
  const { path, tip: [tx, ty] } = TAILS[mood];
  return `
<svg class="vorozhka" data-mood="${mood}" viewBox="0 0 400 450" role="img" aria-label="Кіт-ворожка ${VOROZHKA_MOODS[mood]}">
  <defs><clipPath id="${id}-head"><path d="${HEAD}"/></clipPath></defs>
  <ellipse cx="200" cy="434" rx="130" ry="13" class="vorozhka-ground"/>
  <g class="vorozhka-all">
    <g class="vorozhka-tail">
      <path d="${path}" class="tail-line"/>
      <path d="${path}" class="tail-fur"/>
      <circle cx="${tx - 7}" cy="${ty}" r="9" class="f-white line-thin"/>
      <circle cx="${tx + 7}" cy="${ty}" r="9" class="f-white line-thin"/>
    </g>
    <g class="vorozhka-body">
      <ellipse cx="164" cy="428" rx="28" ry="12" class="f-muzzle line"/>
      <ellipse cx="236" cy="428" rx="28" ry="12" class="f-muzzle line"/>
      <path d="${CLOAK}" class="f-cloak line"/>
      <path d="${LINING}" class="f-lining line-thin"/>
      <path d="${star(128, 384, 11)} ${star(272, 372, 9)} ${star(150, 322, 7)}" class="f-star line-thin"/>
      <path d="M96 410 C140 428 260 428 304 410" class="trim"/>
    </g>
    <g class="vorozhka-head">
      ${ear("left")}${ear("right")}
      <path d="${HEAD}" class="f-fur"/>
      <g clip-path="url(#${id}-head)">
        <path d="M112 200 h26 M112 218 h20 M288 200 h-26 M288 218 h-20" class="stripes"/>
        <ellipse cx="200" cy="244" rx="64" ry="38" class="f-muzzle"/>
      </g>
      <path d="${HEAD}" class="outline"/>
      <g class="vorozhka-face">
        <ellipse cx="124" cy="226" rx="14" ry="8" class="blush"/><ellipse cx="276" cy="226" rx="14" ry="8" class="blush"/>
        ${EYES[mood]}
        <path d="M188 208 h24 l-12 14 Z" class="f-nose line-thin"/>
        ${MOUTHS[mood]}
        <path d="M150 232 l-108 -16 M148 244 l-112 6 M152 256 l-100 26 M250 232 l108 -16 M252 244 l112 6 M248 256 l100 26" class="stroke whisker"/>
      </g>
      <g class="vorozhka-hat">
        <path d="M128 148 C152 104 190 58 232 22 C236 40 250 54 258 62 C268 88 274 118 272 148 Z" class="f-cloak line"/>
        <path d="M132 142 C168 156 232 156 270 140 L272 152 C232 168 168 168 130 154 Z" class="f-lining line-thin"/>
        <path d="${star(204, 100, 17)}" class="f-star line-thin"/>
        <ellipse cx="200" cy="154" rx="104" ry="16" class="f-cloak line"/>
        <path d="M232 22 q18 -10 26 6" class="stroke thin"/>
      </g>
    </g>
    <g class="vorozhka-paws">${GESTURES[mood]}</g>
  </g>
</svg>`;
}
