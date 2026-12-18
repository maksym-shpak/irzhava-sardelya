import { escapeHtml } from "../html.ts";
import "./Button.css";

export const KINDS = { primary: "головна", secondary: "другорядна" } as const;
export type Kind = keyof typeof KINDS;

export function button(label: string, kind: Kind = "primary", disabled = false): string {
  return `<button type="button" class="button" data-kind="${kind}"${disabled ? " disabled" : ""}>${escapeHtml(label)}</button>`;
}
