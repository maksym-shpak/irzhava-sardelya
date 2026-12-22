import { cardTable, cardTableLabel, type CardTableOptions } from "../../primitives/Cards/Cards.ts";
import { bowl, bowlCaption, type BowlOptions } from "../../primitives/Bowl/Bowl.ts";
import { bubble, type Speaker } from "../../primitives/Bubble/Bubble.ts";
import { button } from "../../primitives/Button/Button.ts";
import { kryhtaSvg, type KryhtaMood } from "../../primitives/Kryhta/Kryhta.ts";
import { parrotSvg, type ParrotMood } from "../../primitives/Parrot/Parrot.ts";
import { READY, readySign, type Ready } from "../../primitives/ReadySign/ReadySign.ts";
import { rocketSvg } from "../../primitives/Rocket/Rocket.ts";
import { sardelyaSvg, type Mood } from "../../primitives/Sardelya/Sardelya.ts";
import { VOROZHKA_MOODS, vorozhkaSvg, type VorozhkaMood } from "../../primitives/Vorozhka/Vorozhka.ts";
import "./ComicPanel.css";

export const SCENES = { room: "кімната вночі", space: "політ", planet: "на планеті", bowls: "планета Мисок" } as const;
export type Scene = keyof typeof SCENES;

/** Один крок кадру. Настрій і сцена тримаються, доки наступний крок їх не змінить. */
export type Beat = {
  speaker: Speaker; text: string; scene?: Scene; cat?: Mood; parrot?: ParrotMood | "hidden";
  /** Крихта, миска й тарілка ready: як і решта, тримаються до наступної зміни. */
  chef?: KryhtaMood | "hidden"; bowl?: BowlOptions | "hidden"; ready?: Ready | "hidden";
  /** Кіт-ворожка за столом і стіл із картками: так само тримаються до наступної зміни. */
  oracle?: VorozhkaMood | "hidden"; table?: CardTableOptions | "hidden";
  /** `table` — крупний кадр: стіл на всю ширину, герої за ним. Тримається до наступної зміни. */
  view?: "wide" | "table";
};

/** Далека миска без напису: прикраса планети Мисок. */
const farBowl = (place: number) => `<svg class="panel-far-bowl panel-far-bowl-${place}" viewBox="0 0 100 60" aria-hidden="true"><path d="M8 18 H92 C88 46 70 56 50 56 C30 56 12 46 8 18 Z"/><rect x="3" y="10" width="94" height="12" rx="6"/></svg>`;

const sofa = `
<svg class="panel-sofa" viewBox="0 0 400 150" aria-hidden="true">
  <rect x="30" y="10" width="340" height="100" rx="30" class="sofa-back"/>
  <rect x="6" y="56" width="60" height="80" rx="24" class="sofa-arm"/><rect x="334" y="56" width="60" height="80" rx="24" class="sofa-arm"/>
  <rect x="46" y="82" width="308" height="52" rx="18" class="sofa-seat"/>
</svg>`;

const BACKDROPS: Record<Scene, string> = {
  room: `<span class="panel-window" aria-hidden="true"><i></i></span>${sofa}`,
  space: `<span class="panel-far panel-far-1" aria-hidden="true"></span><span class="panel-far panel-far-2" aria-hidden="true"></span><span class="panel-rocket">${rocketSvg()}</span>`,
  planet: `<span class="panel-far panel-far-1" aria-hidden="true"></span><span class="panel-ground" aria-hidden="true"></span>`,
  bowls: `<span class="panel-rocket panel-rocket-landed">${rocketSvg()}</span>${farBowl(1)}${farBowl(2)}<span class="panel-ground" aria-hidden="true"></span><span class="panel-table" aria-hidden="true"></span>`,
};

const blanket = `
<svg class="panel-blanket" viewBox="0 0 300 120" aria-hidden="true">
  <path d="M10 118 C6 60 40 22 110 22 C190 22 250 50 292 118 Z" class="blanket-body"/>
  <path d="M60 118 C70 70 100 48 130 44 M130 118 C140 76 160 58 190 52 M200 118 C210 86 226 70 250 64" class="blanket-fold"/>
</svg>`;

export function sleepScene(): HTMLElement {
  const root = document.createElement("div");
  root.className = "panel panel-sleep";
  root.innerHTML = `
    <div class="panel-stage" data-scene="room" role="img" aria-label="Сарделя спить на дивані під ковдрою">
      <div class="panel-backdrop">${BACKDROPS.room}</div>
      <div class="panel-cat">${sardelyaSvg("sleepy")}</div>
      ${blanket}
    </div>`;
  return root;
}

/** Комікс-кадр: репліки з'являються по черзі, на екрані лишаються дві останні. */
/** `start` — з якої репліки показати кадр (для історій; читачка завжди починає з першої). */
export function comicPanel(beats: Beat[], onDone?: () => void, start = 0): HTMLElement {
  const root = document.createElement("section");
  root.className = "panel";
  root.innerHTML = `
    <div class="panel-stage"><div class="panel-backdrop"></div><div class="panel-cat"></div><div class="panel-parrot"></div><div class="panel-chef"></div><div class="panel-bowl"></div><div class="panel-sign"></div><div class="panel-oracle"></div><div class="panel-table-cards"></div></div>
    <div class="panel-talk" aria-live="polite"></div>
    <nav class="panel-nav" aria-label="Репліки">${button("Назад", "secondary")}<span class="panel-count"></span>${button("Далі")}</nav>`;
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const [back, next] = root.querySelectorAll("button") as unknown as [HTMLButtonElement, HTMLButtonElement];
  let index = Math.min(Math.max(0, start), beats.length - 1);
  let shown = "";

  const at = <K extends keyof Beat>(key: K): Beat[K] | undefined => beats.slice(0, index + 1).findLast((beat) => beat[key])?.[key];

  function paint(target: HTMLElement, key: string, html: () => string) {
    // Перемальовуємо лише те, що змінилося, щоб анімації не починалися щоразу спочатку.
    if (target.dataset.key === key) return;
    target.dataset.key = key;
    target.innerHTML = html();
  }

  function show() {
    const scene = at("scene") ?? "planet";
    const cat = at("cat") ?? "calm";
    const parrot = at("parrot") ?? "hidden";
    const chef = at("chef") ?? "hidden";
    const dish = at("bowl") ?? "hidden";
    const ready = at("ready") ?? "hidden";
    const oracle = at("oracle") ?? "hidden";
    const cards = at("table") ?? "hidden";
    const stage = find(".panel-stage");
    stage.dataset.scene = scene;
    stage.dataset.table = String(cards !== "hidden" || oracle !== "hidden");
    stage.dataset.view = at("view") ?? "wide";
    const seen = [`Сцена: ${SCENES[scene]}`];
    if (dish !== "hidden") seen.push(bowlCaption(dish));
    if (ready !== "hidden") seen.push(`тарілка ready: ${ready === "yes" ? "true" : "false"}, картка «${READY[ready]}»`);
    if (oracle !== "hidden") seen.push(`Кіт-ворожка ${VOROZHKA_MOODS[oracle]}`);
    if (cards !== "hidden") seen.push(cardTableLabel(cards));
    stage.setAttribute("aria-label", seen.join(", "));
    if (scene !== shown) { find(".panel-backdrop").innerHTML = BACKDROPS[scene]; shown = scene; }
    paint(find(".panel-cat"), cat, () => sardelyaSvg(cat));
    paint(find(".panel-parrot"), parrot, () => (parrot === "hidden" ? "" : parrotSvg(parrot)));
    paint(find(".panel-chef"), chef, () => (chef === "hidden" ? "" : kryhtaSvg(chef)));
    paint(find(".panel-bowl"), JSON.stringify(dish), () => (dish === "hidden" ? "" : bowl(dish)));
    paint(find(".panel-sign"), ready, () => (ready === "hidden" ? "" : readySign(ready)));
    paint(find(".panel-oracle"), oracle, () => (oracle === "hidden" ? "" : vorozhkaSvg(oracle)));
    paint(find(".panel-table-cards"), JSON.stringify(cards), () => (cards === "hidden" ? "" : cardTable(cards)));
    find(".panel-talk").innerHTML = beats.slice(Math.max(0, index - 1), index + 1).map((beat) => bubble(beat.speaker, beat.text)).join("");
    find(".panel-count").textContent = `${index + 1} з ${beats.length}`;
    back.disabled = index === 0;
    next.textContent = index === beats.length - 1 ? "Готово!" : "Далі";
  }

  back.addEventListener("click", () => {
    index = Math.max(0, index - 1);
    show();
    // Вимкнена кнопка втрачає фокус, тож на першій репліці він переходить на «Далі».
    if (back.disabled) next.focus();
  });
  next.addEventListener("click", () => {
    if (index === beats.length - 1) { onDone?.(); return; }
    index += 1;
    show();
  });
  show();
  return root;
}
