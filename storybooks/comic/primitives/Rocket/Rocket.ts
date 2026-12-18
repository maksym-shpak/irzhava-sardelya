import "./Rocket.css";

/** Поштова ракета. Прикраса: про політ завжди сказано й текстом. */
export const rocketSvg = () => `
<svg class="rocket" viewBox="0 0 100 160" aria-hidden="true">
  <path d="M34 120 Q50 168 66 120 Z" class="rocket-flame"/>
  <path d="M26 86 L6 126 L32 116 Z M74 86 L94 126 L68 116 Z" class="rocket-fin"/>
  <path d="M50 4 C80 30 82 80 70 120 H30 C18 80 20 30 50 4 Z" class="rocket-body"/>
  <circle cx="50" cy="56" r="17" class="rocket-window"/>
  <rect x="34" y="86" width="32" height="22" rx="4" class="rocket-mail"/>
  <path d="M34 90 l16 11 l16 -11" class="rocket-fold"/>
</svg>`;
