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

type Lookup = <K extends keyof Beat>(key: K) => Beat[K] | undefined;

function paint(target: HTMLElement, key: string, html: () => string) {
  // Перемальовуємо лише те, що змінилося, щоб анімації не починалися щоразу спочатку.
  if (target.dataset.key === key) return;
  target.dataset.key = key;
  target.innerHTML = html();
}

type PartField = "parrot" | "chef" | "bowl" | "ready" | "oracle" | "table";
type Shown<K extends PartField> = Exclude<Beat[K], "hidden" | undefined>;
type PartOptions<T> = { json?: boolean; label?: (value: T) => string; table?: boolean };
type PartView = { selector: string; key: string; html: () => string; labels: string[]; table: boolean };

/** Стан одного необов'язкового елемента: видимість визначається тут один раз. */
function partView<T>(selector: string, state: T | "hidden", draw: (value: T) => string, options: PartOptions<T>): PartView {
  const visible = state !== "hidden";
  const value = state as T;
  return {
    selector,
    // Миска й картки порівнюються за JSON (разом з лапками навколо "hidden"), решта — за самим рядком.
    key: options.json ? JSON.stringify(state) : String(state),
    html: () => (visible ? draw(value) : ""),
    labels: visible && options.label ? [options.label(value)] : [],
    table: visible && !!options.table,
  };
}

const part = <K extends PartField>(field: K, selector: string, draw: (value: Shown<K>) => string, options: PartOptions<Shown<K>> = {}) =>
  (at: Lookup) => partView<Shown<K>>(selector, (at(field) ?? "hidden") as Shown<K> | "hidden", draw, options);

const readyLabel = (ready: Ready) => `тарілка ready: ${ready === "yes" ? "true" : "false"}, картка «${READY[ready]}»`;

// Порядок збігається з порядком контейнерів у .panel-stage і з порядком підписів.
const PARTS = [
  part("parrot", ".panel-parrot", parrotSvg),
  part("chef", ".panel-chef", kryhtaSvg),
  part("bowl", ".panel-bowl", bowl, { json: true, label: bowlCaption }),
  part("ready", ".panel-sign", readySign, { label: readyLabel }),
  part("oracle", ".panel-oracle", vorozhkaSvg, { label: (mood) => `Кіт-ворожка ${VOROZHKA_MOODS[mood]}`, table: true }),
  part("table", ".panel-table-cards", cardTable, { json: true, label: cardTableLabel, table: true }),
];

/** Усе, що кадр показує для поточної позиції; Сарделя, фон і ракурс мають власні правила. */
function describeScene(at: Lookup) {
  const scene = at("scene") ?? "planet";
  const items = PARTS.map((read) => read(at));
  return {
    scene,
    cat: at("cat") ?? "calm",
    view: at("view") ?? "wide",
    items,
    table: items.some((item) => item.table),
    label: [`Сцена: ${SCENES[scene]}`, ...items.flatMap((item) => item.labels)].join(", "),
  };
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

  function showScene() {
    const view = describeScene(at);
    const stage = find(".panel-stage");
    stage.dataset.scene = view.scene;
    stage.dataset.table = String(view.table);
    stage.dataset.view = view.view;
    stage.setAttribute("aria-label", view.label);
    if (view.scene !== shown) { find(".panel-backdrop").innerHTML = BACKDROPS[view.scene]; shown = view.scene; }
    paint(find(".panel-cat"), view.cat, () => sardelyaSvg(view.cat));
    for (const item of view.items) paint(find(item.selector), item.key, item.html);
  }

  function show() {
    showScene();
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
