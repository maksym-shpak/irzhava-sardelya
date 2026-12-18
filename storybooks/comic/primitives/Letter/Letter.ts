import { escapeHtml } from "../html.ts";
import "./Letter.css";

/** Запечатаний лист: дотик відкриває його, і `onOpen` про це повідомляє. */
export function letter(from: string, text: string, onOpen?: () => void): HTMLElement {
  const root = document.createElement("div");
  root.className = "letter";
  root.innerHTML = `
    <button type="button" class="letter-envelope">
      <span class="letter-flap" aria-hidden="true"></span>
      <span class="letter-wax" aria-hidden="true">♥</span>
      <span class="letter-from">Лист від: ${escapeHtml(from)}</span>
      <span class="letter-hint">Торкнися, щоб відкрити</span>
    </button>
    <div class="letter-sheet" tabindex="-1" hidden><p>${escapeHtml(text)}</p><p class="letter-sign">— від ${escapeHtml(from)}</p></div>`;
  const envelope = root.querySelector("button")!;
  const sheet = root.querySelector<HTMLElement>(".letter-sheet")!;
  envelope.addEventListener("click", () => {
    envelope.hidden = true;
    sheet.hidden = false;
    sheet.focus();
    onOpen?.();
  });
  return root;
}
