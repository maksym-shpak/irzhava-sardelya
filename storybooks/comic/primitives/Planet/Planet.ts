import { escapeHtml } from "../html.ts";
import "./Planet.css";

export const PLANET_STATES = { planned: "Заплановано", open: "Ще не почато", progress: "У процесі", done: "Пройдено" } as const;
export type PlanetState = keyof typeof PLANET_STATES;

/** Поверхні, за якими планети відрізняються не лише кольором. */
const SURFACES = [
  `<circle cx="70" cy="76" r="14"/><circle cx="126" cy="120" r="20"/><circle cx="120" cy="66" r="8"/>`,
  `<path d="M40 82 q60 24 122 -4 v18 q-60 28 -122 4 Z M50 126 q48 20 100 0 v12 q-48 24 -100 0 Z"/>`,
  `<path d="M58 62 q28 -16 40 6 q6 22 -22 24 q-30 0 -18 -30 Z M106 108 q36 -8 36 18 q-8 30 -34 16 q-20 -16 -2 -34 Z"/>`,
  `<path d="M44 100 q14 -20 28 0 t28 0 t28 0 t28 0 v14 q-14 -20 -28 0 t-28 0 t-28 0 t-28 0 Z"/>`,
  `<circle cx="66" cy="96" r="7"/><circle cx="96" cy="70" r="7"/><circle cx="130" cy="92" r="7"/><circle cx="96" cy="126" r="7"/><circle cx="130" cy="132" r="7"/>`,
];

let instances = 0;

export function planet(number: number, title: string, state: PlanetState): string {
  const id = `planet-${++instances}`;
  const look = number % SURFACES.length;
  const ring = look === 1 || look === 4;
  return `
<figure class="planet" data-state="${state}" style="--planet: var(--color-planet-${look + 1})">
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <defs><clipPath id="${id}"><circle cx="100" cy="100" r="68"/></clipPath></defs>
    ${ring ? `<path d="M22 112 C-6 140 60 148 120 130 C180 112 214 76 178 70" class="ring"/>` : ""}
    <circle cx="100" cy="100" r="68" class="globe"/>
    <g clip-path="url(#${id})" class="surface">${SURFACES[look]}<path d="M168 100 A68 68 0 0 1 60 155 C130 160 165 100 140 45 A68 68 0 0 1 168 100 Z" class="shade"/></g>
    <circle cx="100" cy="100" r="68" class="rim"/>
    ${ring ? `<path d="M22 112 C40 134 90 128 130 114 C170 98 196 80 178 70" class="ring"/>` : ""}
    ${state === "open" || state === "progress" ? `<g class="flag"><path d="M100 36 v-30" class="pole"/><path d="M100 7 h38 l-10 11 l10 11 h-38 Z" class="cloth"/></g>` : ""}
    ${state === "done" ? `<circle cx="154" cy="46" r="28" class="seal"/><path d="M141 47 l10 10 l18 -20" class="tick"/>` : ""}
    ${state === "planned" ? `<g class="lock"><path d="M86 98 v-12 a14 14 0 0 1 28 0 v12" class="shackle"/><rect x="76" y="96" width="48" height="38" rx="8"/></g>` : ""}
  </svg>
  <figcaption><b>${number}. ${escapeHtml(title)}</b><span>${PLANET_STATES[state]}</span></figcaption>
</figure>`;
}
