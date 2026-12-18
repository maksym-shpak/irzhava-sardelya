import { escapeHtml } from "../html.ts";
import "./Stamp.css";

let instances = 0;

/** Штамп паспорта за доставлену главу. */
export function stamp(number: number, title: string): string {
  const id = `stamp-${++instances}`;
  return `
<svg class="stamp" viewBox="0 0 200 200" role="img" aria-label="Штамп: планета ${number}, ${escapeHtml(title)}">
  <circle cx="100" cy="100" r="94" class="stamp-paper"/>
  <circle cx="100" cy="100" r="86" class="stamp-dash"/>
  <circle cx="100" cy="100" r="52" class="stamp-ring"/>
  <path id="${id}" d="M32 100 a68 68 0 1 1 136 0" fill="none"/>
  <text class="stamp-arc"><textPath href="#${id}" startOffset="50%">КОСМІЧНА ПОШТА</textPath></text>
  <text x="100" y="122" class="stamp-number">${number}</text>
  <path id="${id}-low" d="M24 100 a76 76 0 0 0 152 0" fill="none"/>
  <text class="stamp-arc"><textPath href="#${id}-low" startOffset="50%">★ ДОСТАВЛЕНО ★</textPath></text>
</svg>`;
}
