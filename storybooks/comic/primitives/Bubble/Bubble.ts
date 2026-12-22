import { escapeHtml } from "../html.ts";
import "./Bubble.css";

export const SPEAKERS = { cat: "Сарделя", parrot: "Папуга-Компілятор", chef: "Крихта", oracle: "Кіт-ворожка", narrator: "Оповідач" } as const;
export type Speaker = keyof typeof SPEAKERS;

/** Репліка героя або підпис оповідача. Ім'я написано словами, щоб героя не визначав лише колір. */
export function bubble(speaker: Speaker, text: string): string {
  const name = speaker === "narrator" ? "" : `<b class="bubble-name">${SPEAKERS[speaker]}</b>`;
  return `<div class="bubble" data-speaker="${speaker}">${name}<p>${escapeHtml(text)}</p></div>`;
}
