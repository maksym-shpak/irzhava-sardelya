import type { Meta, StoryObj } from "@storybook/html-vite";
import { expect } from "storybook/test";
import { comicPanel, type Beat, type Scene } from "./ComicPanel.ts";

const meta: Meta = { title: "Блоки/Комікс-кадр" };
export default meta;

const FIRST_DELIVERY: Beat[] = [
  { scene: "room", cat: "sleepy", speaker: "narrator", text: "Удень Сарделя спить на дивані. Хр-р-р…" },
  { cat: "surprised", speaker: "cat", text: "Ой! Уже ніч? Напарнице, прокидайся!" },
  { cat: "happy", speaker: "cat", text: "Ми з тобою — космічна пошта. Летімо!" },
  { scene: "space", speaker: "narrator", text: "Ракета мчить до першої планети." },
  { scene: "planet", cat: "calm", parrot: "calm", speaker: "parrot", text: "Вітаю! Покажіть ваш лист." },
  { cat: "worried", speaker: "cat", text: "Я ще не вмію писати листи комп'ютеру…" },
  { cat: "happy", parrot: "approves", speaker: "parrot", text: "Навчимо! Лист для комп'ютера називається програмою." },
];

const BOWLS: Beat[] = [
  { scene: "bowls", cat: "happy", chef: "calm", bowl: { value: 3, highlight: "value" }, speaker: "chef", text: "Привіт! Я Крихта. Це моя миска, у ній 3 цукерки. Число 3 — це значення." },
  { cat: "proud", bowl: { value: 3, highlight: "name" }, speaker: "chef", text: "Посуд із підписом-іменем і значенням усередині — це змінна. Моя миска — перший приклад." },
  { cat: "worried", chef: "surprised", parrot: "checking", bowl: { value: 3, sealed: true }, speaker: "chef", text: "Ой! Треба, щоб цукерок стало 5!" },
  { cat: "proud", chef: "happy", parrot: "approves", bowl: { value: 5, before: 3, state: "updated" }, speaker: "chef", text: "Бачу 5! Ти допомогла, напарнице!" },
  { cat: "surprised", chef: "calm", parrot: "calm", bowl: { value: 5, sealed: true }, ready: "no", speaker: "chef", text: "У мене ще тарілка ready: на ній картка «так» або «ні»." },
  { cat: "happy", chef: "happy", ready: "yes", speaker: "cat", text: "Готово! Кладу картку «так» на тарілку." },
];

/** Крок 4 сценарію глави 2: загальний кадр, потім крупний кадр столу для кроків 5–8. Репліки дослівно. */
const CARDS: Beat[] = [
  { scene: "planet", cat: "happy", oracle: "calm", table: { fan: true }, speaker: "narrator", text: "Посеред планети стоїть стіл. На ньому лежить закрита картка із загаданим числом." },
  { speaker: "oracle", text: "Мур-р. Я Кіт-ворожка. Я загадав число. Спробуй вгадати, а я підкажу." },
  { oracle: "divine", speaker: "oracle", text: "Підказки дві: «більше» і «менше». А «вгадала» — це вже результат. Обирай число на картках." },
  { cat: "happy", speaker: "cat", text: "Спробуймо, напарнице! На картках числа 5, 7 і 9." },
];

const CLOSE: Beat[] = [
  { view: "table", cat: "calm", oracle: "divine", table: { fan: true }, speaker: "cat", text: "Назви число, напарнице. Кіт покаже підказку." },
  { cat: "surprised", oracle: "cheer", table: { guess: 5, hint: "higher" }, speaker: "oracle", text: "Ти назвала 5. Підказка: «більше». Назви число більше за 5." },
  { cat: "worried", oracle: "cheer", table: { guess: 9, hint: "lower", strip: [{ guess: 5, hint: "higher" }] }, speaker: "oracle", text: "Ти назвала 9. Підказка: «менше». Назви число менше за 9." },
  { cat: "happy", oracle: "happy", parrot: "approves", table: { secret: "open", guess: 7, hint: "got", strip: [{ guess: 5, hint: "higher" }, { guess: 9, hint: "lower" }] }, speaker: "oracle", text: "Ти назвала 7. Вгадала! Загадане число — 7." },
  { cat: "surprised", oracle: "calm", parrot: "calm", table: { secret: "open", guess: 5 }, speaker: "oracle", text: "Я не вгадую, а питаю: «Твоє число менше за моє?» Відповідь — «так» або «ні»." },
];

// ---------- Спільні перевірки ----------

const CONTAINERS = ["panel-backdrop", "panel-cat", "panel-parrot", "panel-chef", "panel-bowl", "panel-sign", "panel-oracle", "panel-table-cards"];
/** [сцена, чи є стіл, ракурс, повний aria-label]. */
type Step = [Scene, boolean, "wide" | "table", string];

const panelIn = (canvas: HTMLElement) => canvas.querySelector<HTMLElement>("section.panel")!;
const parts = (panel: HTMLElement) => {
  const [back, next] = panel.querySelectorAll("button") as unknown as [HTMLButtonElement, HTMLButtonElement];
  const stage = panel.querySelector<HTMLElement>(".panel-stage")!;
  return { back, next, stage, box: (cls: string) => stage.querySelector<HTMLElement>(`.${cls}`)! };
};
const mount = (canvas: HTMLElement, panel: HTMLElement) => { canvas.append(panel); return panel; };

/** Ключ перемальовування контейнера й його перший дочірній вузол. Фон «ключується» сценою. */
const snapshot = (panel: HTMLElement) => {
  const { stage, box } = parts(panel);
  return CONTAINERS.map((cls) => ({
    key: cls === "panel-backdrop" ? stage.dataset.scene : box(cls).dataset.key,
    node: box(cls).firstElementChild,
  }));
};
const keysOf = (panel: HTMLElement) => snapshot(panel).map((item) => item.key);

function expectStep(panel: HTMLElement, beats: Beat[], i: number, [scene, table, view, label]: Step) {
  const { back, next, stage } = parts(panel);
  const at = `позиція ${i}`;
  expect(stage.dataset.scene, `${at}: data-scene`).toBe(scene);
  expect(stage.dataset.table, `${at}: data-table`).toBe(String(table));
  expect(stage.dataset.view, `${at}: data-view`).toBe(view);
  expect(stage.getAttribute("aria-label"), `${at}: aria-label`).toBe(label);
  const talk = panel.querySelector(".panel-talk")!;
  expect(talk.getAttribute("aria-live"), `${at}: aria-live`).toBe("polite");
  const shown = [...talk.querySelectorAll<HTMLElement>(".bubble")].map((bubble) => `${bubble.dataset.speaker}|${bubble.querySelector("p")!.textContent}`);
  const expected = beats.slice(Math.max(0, i - 1), i + 1).map((beat) => `${beat.speaker}|${beat.text}`);
  expect(shown, `${at}: репліки`).toEqual(expected);
  expect(panel.querySelector(".panel-count")!.textContent, `${at}: лічильник`).toBe(`${i + 1} з ${beats.length}`);
  expect(back.disabled, `${at}: «Назад»`).toBe(i === 0);
  expect(next.textContent, `${at}: «Далі»/«Готово!»`).toBe(i === beats.length - 1 ? "Готово!" : "Далі");
}

/** Однаковий ключ зберігає вузол, змінений — замінює. */
function expectContinuity(before: ReturnType<typeof snapshot>, after: ReturnType<typeof snapshot>, at: string) {
  CONTAINERS.forEach((cls, j) => {
    const same = before[j].key === after[j].key;
    if (same) expect(after[j].node, `${at}: ${cls} зберігає вузол`).toBe(before[j].node);
    else expect(after[j].node, `${at}: ${cls} замінює вузол`).not.toBe(before[j].node);
  });
}

/** Проходить кадр уперед і назад: стан залежить лише від позиції, а вузли — лише від ключів. */
function walk(panel: HTMLElement, beats: Beat[], steps: Step[]) {
  const { back, next } = parts(panel);
  const forward = [snapshot(panel)];
  expectStep(panel, beats, 0, steps[0]);
  for (let i = 1; i < steps.length; i++) {
    next.click();
    expectStep(panel, beats, i, steps[i]);
    forward.push(snapshot(panel));
    expectContinuity(forward[i - 1], forward[i], `уперед ${i}`);
  }
  for (let i = steps.length - 2; i >= 0; i--) {
    const before = snapshot(panel);
    back.click();
    expectStep(panel, beats, i, steps[i]);
    const now = snapshot(panel);
    expect(keysOf(panel), `назад ${i}: ключі як при русі вперед`).toEqual(forward[i].map((item) => item.key));
    expectContinuity(before, now, `назад ${i}`);
  }
  expect(document.activeElement, "фокус на «Далі» після повернення на початок").toBe(next);
}

/** Прямий старт із середини діалогу дає той самий кадр, що й гортання. */
function startsLikeWalk(panel: HTMLElement, beats: Beat[], steps: Step[], start: number) {
  expectStep(panel, beats, start, steps[start]);
  const walked = comicPanel(beats);
  for (let i = 0; i < start; i++) parts(walked).next.click();
  expect(keysOf(panel), "ключі збігаються з гортанням").toEqual(keysOf(walked));
}

const P = "Сцена: на планеті, Кіт-ворожка ";
const FAN = "Стіл Кота-ворожки: закрита картка із загаданим числом; віяло з трьох карток: дві підказки й результат";
const GUESS = "Стіл Кота-ворожки: закрита картка із загаданим числом; ";
const OPEN = "Стіл Кота-ворожки: відкрита картка 7; ";
const STORY_STEPS: Step[] = [
  ["room", false, "wide", "Сцена: кімната вночі"], ["room", false, "wide", "Сцена: кімната вночі"], ["room", false, "wide", "Сцена: кімната вночі"],
  ["space", false, "wide", "Сцена: політ"],
  ["planet", false, "wide", "Сцена: на планеті"], ["planet", false, "wide", "Сцена: на планеті"], ["planet", false, "wide", "Сцена: на планеті"],
];
const B = "Сцена: планета Мисок, ";
const BOWLS_STEPS: Step[] = [
  ["bowls", false, "wide", `${B}у мисці: 3`], ["bowls", false, "wide", `${B}у мисці: 3`], ["bowls", false, "wide", `${B}у мисці: 3, запаковано`],
  ["bowls", false, "wide", `${B}було 3, стало 5`],
  ["bowls", false, "wide", `${B}у мисці: 5, запаковано, тарілка ready: false, картка «ні»`],
  ["bowls", false, "wide", `${B}у мисці: 5, запаковано, тарілка ready: true, картка «так»`],
];
const CARDS_STEPS: Step[] = [
  ["planet", true, "wide", `${P}спокійний, ${FAN}`], ["planet", true, "wide", `${P}спокійний, ${FAN}`],
  ["planet", true, "wide", `${P}ворожить, ${FAN}`], ["planet", true, "wide", `${P}ворожить, ${FAN}`],
];
const CLOSE_STEPS: Step[] = [
  ["planet", true, "table", `${P}ворожить, ${FAN}`],
  ["planet", true, "table", `${P}підбадьорює, ${GUESS}картка спроби 5; підказка «більше»`],
  ["planet", true, "table", `${P}підбадьорює, ${GUESS}картка спроби 9; підказка «менше»; раніше: 5 — більше`],
  ["planet", true, "table", `${P}радіє, ${OPEN}картка спроби 7; результат «вгадала»; раніше: 5 — більше, 9 — менше`],
  ["planet", true, "table", `${P}спокійний, ${OPEN}картка спроби 5`],
];

export const OracleTable: StoryObj = {
  name: "Стіл Кота-ворожки: загальний кадр",
  render: () => comicPanel(CARDS),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const panel = panelIn(canvasElement);
    walk(panel, CARDS, CARDS_STEPS);
  },
};

export const TableClose: StoryObj = {
  name: "Стіл Кота-ворожки: крупно",
  render: () => comicPanel(CLOSE),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    walk(panelIn(canvasElement), CLOSE, CLOSE_STEPS);
  },
};

export const TableCloseGuess: StoryObj = {
  name: "Стіл Кота-ворожки: крупно, спроба",
  render: () => comicPanel(CLOSE, undefined, 2),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => startsLikeWalk(panelIn(canvasElement), CLOSE, CLOSE_STEPS, 2),
};

export const TableCloseGot: StoryObj = {
  name: "Стіл Кота-ворожки: крупно, збіг",
  render: () => comicPanel(CLOSE, undefined, 3),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => startsLikeWalk(panelIn(canvasElement), CLOSE, CLOSE_STEPS, 3),
};

export const BowlPlanet: StoryObj = {
  name: "Планета Мисок",
  render: () => comicPanel(BOWLS),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    walk(panelIn(canvasElement), BOWLS, BOWLS_STEPS);
  },
};

export const Story: StoryObj = {
  name: "Перша доставка",
  render: () => comicPanel(FIRST_DELIVERY),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const panel = panelIn(canvasElement);
    const stage = panel.querySelector(".panel-stage")!;
    expect([...stage.children].map((child) => child.className), "порядок контейнерів").toEqual(CONTAINERS);
    walk(panel, FIRST_DELIVERY, STORY_STEPS);
  },
};

// ---------- Короткі приклади станів, яких немає в демонстраціях ----------

const HIDE_ALL: Beat[] = [
  { speaker: "narrator", text: "Початкові значення." },
  { scene: "bowls", parrot: "calm", chef: "calm", bowl: { value: 1 }, ready: "yes", oracle: "calm", table: { fan: true }, view: "table", speaker: "narrator", text: "Усе видно." },
  { parrot: "hidden", chef: "hidden", bowl: "hidden", ready: "hidden", oracle: "hidden", table: "hidden", speaker: "narrator", text: "Усе приховано." },
  { speaker: "narrator", text: "Приховане успадковується." },
];
const HIDE_ALL_STEPS: Step[] = [
  ["planet", false, "wide", "Сцена: на планеті"],
  ["bowls", true, "table", `${B}у мисці: 1, тарілка ready: true, картка «так», Кіт-ворожка спокійний, ${FAN}`],
  ["bowls", false, "table", "Сцена: планета Мисок"],
  ["bowls", false, "table", "Сцена: планета Мисок"],
];
const ALL_HIDDEN_KEYS = [undefined, "calm", "hidden", "hidden", '"hidden"', "hidden", "hidden", '"hidden"'];

const TABLE_PARTS: Beat[] = [
  { oracle: "calm", speaker: "narrator", text: "Лише Кіт-ворожка." },
  { view: "table", speaker: "narrator", text: "Крупний кадр, стіл і далі лише персонаж." },
  { oracle: "hidden", table: { fan: true }, speaker: "narrator", text: "Лише картки." },
  { table: "hidden", speaker: "narrator", text: "Обоє приховані, ракурс лишається." },
  { view: "wide", speaker: "narrator", text: "Ракурс змінено окремо." },
];
const TABLE_PARTS_STEPS: Step[] = [
  ["planet", true, "wide", `${P}спокійний`],
  ["planet", true, "table", `${P}спокійний`],
  ["planet", true, "table", `Сцена: на планеті, ${FAN}`],
  ["planet", false, "table", "Сцена: на планеті"],
  ["planet", false, "wide", "Сцена: на планеті"],
];

/** Різні об'єкти з однаковою серіалізацією дають однаковий ключ. */
const SAME_KEYS: Beat[] = [
  { oracle: "calm", bowl: { value: 3 }, table: { fan: true }, speaker: "narrator", text: "Перший." },
  { bowl: { value: 3 }, table: { fan: true }, speaker: "narrator", text: "Нові об'єкти, той самий вміст." },
  { bowl: { value: 4 }, table: { guess: 5 }, speaker: "narrator", text: "Інший вміст." },
  { bowl: "hidden", table: "hidden", speaker: "narrator", text: "Приховано." },
  { oracle: "hidden", speaker: "narrator", text: "Кіт-ворожка зник." },
];

const THREE: Beat[] = [
  { speaker: "narrator", text: "Один." }, { speaker: "cat", text: "Два." }, { speaker: "parrot", text: "Три." },
];

export const HiddenAndInherited: StoryObj = {
  name: "Приховування й успадкування",
  render: () => comicPanel(HIDE_ALL),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const panel = panelIn(canvasElement);
    expect(keysOf(panel), "початкові ключі").toEqual(["planet", "calm", ...ALL_HIDDEN_KEYS.slice(2)]);
    walk(panel, HIDE_ALL, HIDE_ALL_STEPS);
    const { next } = parts(panel);
    next.click();
    expect(keysOf(panel), "усе видно: ключі").toEqual(["bowls", "calm", "calm", "calm", '{"value":1}', "yes", "calm", '{"fan":true}']);
    next.click();
    expect(keysOf(panel), "приховано: ключі").toEqual(["bowls", "calm", "hidden", "hidden", '"hidden"', "hidden", "hidden", '"hidden"']);
    for (const cls of CONTAINERS.slice(2)) expect(parts(panel).box(cls).innerHTML, `приховано: ${cls} порожній`).toBe("");
    next.click();
    expect(keysOf(panel), "успадковане приховування").toEqual(["bowls", "calm", "hidden", "hidden", '"hidden"', "hidden", "hidden", '"hidden"']);
  },
};

export const TableIndependentOfView: StoryObj = {
  name: "Стіл і ракурс незалежні",
  render: () => comicPanel(TABLE_PARTS),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => walk(panelIn(canvasElement), TABLE_PARTS, TABLE_PARTS_STEPS),
};

export const SameKeysKeepNodes: StoryObj = {
  name: "Однакові ключі зберігають вузли",
  render: () => comicPanel(SAME_KEYS),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const panel = panelIn(canvasElement);
    const { next, box } = parts(panel);
    const node = (cls: string) => box(cls).firstElementChild;
    const [cat, bowl, cards, oracle] = ["panel-cat", "panel-bowl", "panel-table-cards", "panel-oracle"].map(node);
    expect([cat, bowl, cards, oracle].every(Boolean), "початково все намальовано").toBe(true);
    expect(box("panel-bowl").dataset.key).toBe('{"value":3}');
    expect(box("panel-table-cards").dataset.key).toBe('{"fan":true}');
    next.click();
    expect(node("panel-bowl"), "миска з тією ж серіалізацією").toBe(bowl);
    expect(node("panel-table-cards"), "картки з тією ж серіалізацією").toBe(cards);
    next.click();
    expect(box("panel-bowl").dataset.key).toBe('{"value":4}');
    expect(box("panel-table-cards").dataset.key).toBe('{"guess":5}');
    expect(node("panel-bowl"), "змінена миска").not.toBe(bowl);
    expect(node("panel-table-cards"), "змінені картки").not.toBe(cards);
    expect(node("panel-oracle"), "незмінний персонаж").toBe(oracle);
    next.click();
    expect(box("panel-bowl").dataset.key, "ключ прихованої миски — серіалізований").toBe('"hidden"');
    expect(box("panel-table-cards").dataset.key, "ключ прихованих карток — серіалізований").toBe('"hidden"');
    expect(box("panel-bowl").innerHTML + box("panel-table-cards").innerHTML, "приховані контейнери порожні").toBe("");
    next.click();
    expect(box("panel-oracle").dataset.key, "ключ прихованого персонажа — рядок").toBe("hidden");
    expect(box("panel-oracle").innerHTML, "прихований персонаж").toBe("");
    expect(node("panel-cat"), "Сарделя не перемальовувалась").toBe(cat);
  },
};

export const StartAndDone: StoryObj = {
  name: "Межі старту й завершення",
  render: () => document.createElement("div"),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const count = (panel: HTMLElement) => panel.querySelector(".panel-count")!.textContent;
    const low = mount(canvasElement, comicPanel(THREE, undefined, -7));
    expect(count(low), "від'ємний start").toBe("1 з 3");
    expect(parts(low).back.disabled).toBe(true);
    const high = mount(canvasElement, comicPanel(THREE, undefined, 99));
    expect(count(high), "завеликий start").toBe("3 з 3");
    expect(parts(high).next.textContent).toBe("Готово!");
    const single = mount(canvasElement, comicPanel([THREE[0]]));
    expect([count(single), parts(single).back.disabled, parts(single).next.textContent]).toEqual(["1 з 1", true, "Готово!"]);

    let done = 0;
    const panel = mount(canvasElement, comicPanel(THREE, () => { done += 1; }));
    const { next } = parts(panel);
    next.click();
    next.click();
    expect(done, "до «Готово!» обробник не викликано").toBe(0);
    const last = panel.querySelector(".panel-talk")!.firstElementChild;
    const label = parts(panel).stage.getAttribute("aria-label");
    next.click();
    expect(done, "один виклик").toBe(1);
    expect(panel.querySelector(".panel-talk")!.firstElementChild, "кадр не показано повторно").toBe(last);
    expect([count(panel), parts(panel).stage.getAttribute("aria-label")]).toEqual(["3 з 3", label]);
    next.click();
    expect(done, "виклик за кожне натискання").toBe(2);

    const bare = mount(canvasElement, comicPanel(THREE, undefined, 2));
    const frame = bare.querySelector(".panel-talk")!.firstElementChild;
    parts(bare).next.click();
    expect([count(bare), bare.querySelector(".panel-talk")!.firstElementChild]).toEqual(["3 з 3", frame]);
  },
};
