import "./Sardelya.css";

export const MOODS = {
  calm: "спокійна",
  happy: "радіє",
  surprised: "дивується",
  worried: "хвилюється",
  proud: "задоволено мружиться",
  sleepy: "спить",
} as const;
export type Mood = keyof typeof MOODS;

const HEAD = "M200 62 C286 62 332 112 332 178 C332 248 276 284 200 284 C124 284 68 248 68 178 C68 112 114 62 200 62 Z";
const BODY = "M200 236 C262 236 296 300 298 362 C300 408 262 424 200 424 C138 424 100 408 102 362 C104 300 138 236 200 236 Z";

const TAILS: Record<Mood, string> = {
  calm: "M278 392 C342 404 372 366 352 322",
  happy: "M280 384 C352 376 350 296 362 232",
  surprised: "M280 372 C356 346 320 290 372 252",
  worried: "M278 402 C326 428 300 436 232 424",
  proud: "M278 390 C350 400 376 340 340 306",
  sleepy: "M282 392 C340 420 270 440 178 426",
};

const openEye = (x: number, pupil: number) => `
  <g class="sardelya-eye">
    <ellipse cx="${x}" cy="176" rx="29" ry="32" class="f-eye line"/>
    <ellipse cx="${x}" cy="178" rx="${pupil}" ry="24" class="f-line"/>
    <circle cx="${x + 9}" cy="164" r="8" class="f-white"/>
    <circle cx="${x - 8}" cy="190" r="4" class="f-white"/>
  </g>`;
const arcEye = (x: number, bend: number) => `<path d="M${x - 26} 178 q26 ${bend} 52 0" class="stroke"/>`;

const EYES: Record<Mood, string> = {
  calm: openEye(146, 14) + openEye(254, 14),
  happy: arcEye(146, -28) + arcEye(254, -28),
  surprised: openEye(146, 20) + openEye(254, 20),
  worried: openEye(146, 18) + openEye(254, 18) + `<path d="M118 138 l48 -14 M282 138 l-48 -14" class="stroke"/>`,
  proud: openEye(146, 12) + arcEye(254, -20),
  sleepy: arcEye(146, 22) + arcEye(254, 22),
};

const MOUTHS: Record<Mood, string> = {
  calm: `<path d="M200 226 q-6 16 -24 8 M200 226 q6 16 24 8" class="stroke thin"/>`,
  happy: `<path d="M174 230 Q200 236 226 230 Q220 266 200 266 Q180 266 174 230 Z" class="f-line line"/><path d="M186 256 q14 -12 28 0 q-14 14 -28 0 Z" class="f-nose"/>`,
  surprised: `<ellipse cx="200" cy="244" rx="12" ry="15" class="f-line"/>`,
  worried: `<path d="M180 244 q10 -12 20 0 q10 12 20 0" class="stroke thin"/>`,
  proud: `<path d="M172 230 q14 16 28 -2 q14 18 28 2" class="stroke thin"/>`,
  sleepy: `<path d="M188 234 q12 10 24 0" class="stroke thin"/>`,
};

const flower = (x: number, y: number, r: number, fill: string) =>
  `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288]
    .map((a) => `<circle cy="${-r}" r="${r * 0.8}" transform="rotate(${a})" class="${fill} line-thin"/>`)
    .join("")}<circle r="${r * 0.55}" class="f-star"/></g>`;

const ear = (side: "left" | "right", fill: string) => `
  <g class="sardelya-ear sardelya-ear-${side}" ${side === "right" ? 'transform="translate(400 0) scale(-1 1)"' : ""}>
    <g class="sardelya-ear-flap">
      <path d="M84 138 C74 82 80 34 92 26 C108 26 150 54 172 82 Z" class="${fill} line"/>
      <path d="M100 108 C94 80 96 56 101 52 C112 56 132 70 144 85 Z" class="f-nose"/>
    </g>
  </g>`;

let instances = 0;

/** Героїня як вбудований SVG. Усі фарби — з токенів `--color-cat-*`. */
export function sardelyaSvg(mood: Mood = "calm"): string {
  const id = `sardelya-${++instances}`;
  const tail = TAILS[mood];
  return `
<svg class="sardelya" data-mood="${mood}" viewBox="0 0 400 450" role="img" aria-label="Сарделя ${MOODS[mood]}">
  <defs>
    <clipPath id="${id}-head"><path d="${HEAD}"/></clipPath>
    <clipPath id="${id}-body"><path d="${BODY}"/></clipPath>
  </defs>
  <ellipse cx="200" cy="428" rx="126" ry="14" class="sardelya-ground"/>
  <g class="sardelya-all">
    <g class="sardelya-tail">
      <path d="${tail}" class="tail-line"/>
      <path d="${tail}" class="tail-fur"/>
      <path d="${tail}" class="tail-rings"/>
    </g>
    <g class="sardelya-body">
      <path d="${BODY}" class="f-fur"/>
      <g clip-path="url(#${id}-body)">
        <path d="M96 318 q30 4 46 20 M94 350 q28 0 44 14 M304 318 q-30 4 -46 20 M306 350 q-28 0 -44 14" class="stripes"/>
        <ellipse cx="116" cy="392" rx="34" ry="30" class="f-rust"/>
        <ellipse cx="286" cy="300" rx="36" ry="40" class="f-rust"/>
        <path d="M200 248 C250 260 252 330 236 424 H164 C148 330 150 260 200 248 Z" class="f-white"/>
      </g>
      <path d="${BODY}" class="outline"/>
      <path d="M150 404 q-4 -46 22 -50 q26 4 22 50 q-2 20 -22 20 q-20 0 -22 -20 Z M206 404 q-4 -46 22 -50 q26 4 22 50 q-2 20 -22 20 q-20 0 -22 -20 Z" class="f-white line"/>
      <path d="M163 412 v10 M173 413 v10 M183 412 v10 M219 412 v10 M229 413 v10 M239 412 v10" class="stroke thin"/>
    </g>
    <g class="sardelya-bag">
      <path d="M128 276 L292 370" class="strap"/>
      <rect x="256" y="352" width="78" height="58" rx="14" class="f-bag line"/>
      <path d="M258 362 q37 36 74 0" class="stroke thin"/>
      <path d="M295 398 c-18 -12 -6 -28 0 -16 c6 -12 18 4 0 16 Z" class="f-pink line-thin"/>
    </g>
    <g class="sardelya-head">
      ${ear("left", "f-fur")}${ear("right", "f-rust")}
      <path d="${HEAD}" class="f-fur"/>
      <g clip-path="url(#${id}-head)">
        <ellipse cx="108" cy="222" rx="54" ry="40" class="f-rust"/>
        <ellipse cx="290" cy="124" rx="50" ry="42" class="f-rust"/>
        <path d="M200 60 v40 M170 64 q2 22 12 36 M230 64 q-2 22 -12 36 M66 170 h36 M68 198 l32 -4 M334 170 h-36 M332 198 l-32 -4" class="stripes"/>
        <path d="M200 120 C214 160 220 190 266 214 C300 232 280 290 200 290 C120 290 100 232 134 214 C180 190 186 160 200 120 Z" class="f-white"/>
      </g>
      <path d="${HEAD}" class="outline"/>
      <g class="sardelya-face">
        <ellipse cx="106" cy="226" rx="17" ry="10" class="blush"/><ellipse cx="294" cy="226" rx="17" ry="10" class="blush"/>
        ${EYES[mood]}
        <path d="M188 208 Q200 202 212 208 Q208 222 200 224 Q192 222 188 208 Z" class="f-nose line-thin"/>
        ${MOUTHS[mood]}
        <path d="M112 232 l-70 -8 M114 246 l-66 12 M288 232 l70 -8 M286 246 l66 12" class="stroke whisker"/>
      </g>
      <g class="sardelya-crown">
        ${flower(128, 90, 11, "f-lavender")}${flower(272, 90, 11, "f-lavender")}${flower(160, 72, 13, "f-pink")}${flower(240, 72, 13, "f-pink")}${flower(200, 64, 17, "f-white")}
      </g>
    </g>
  </g>
  ${mood === "sleepy" ? `<g class="sardelya-zzz"><text x="318" y="96">z</text><text x="346" y="66">z</text><text x="372" y="34">Z</text></g>` : ""}
</svg>`;
}

/** Сарделя, якої можна торкнутися: вона підстрибує, а `onTap` про це повідомляє. */
export function sardelyaButton(mood: Mood, onTap?: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "sardelya-button";
  button.innerHTML = sardelyaSvg(mood);
  button.addEventListener("click", () => {
    button.classList.remove("hop");
    void button.offsetWidth; // щоб анімація почалася знову після другого дотику
    button.classList.add("hop");
    onTap?.();
  });
  return button;
}
