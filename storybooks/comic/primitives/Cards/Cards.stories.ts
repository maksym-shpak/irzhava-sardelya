import type { Meta, StoryObj } from "@storybook/html-vite";
import { figure, gallery } from "../html.ts";
import { actionCards, answerCard, attemptCard, cardTable, exitDoor, hintCardShape, HINTS, loopArrow, type CardTableOptions, type Hint } from "./Cards.ts";

const meta: Meta = { title: "Примітиви/Стіл із картками" };
export default meta;

const KINDS = Object.keys(HINTS) as Hint[];
const wide = (items: string[]) => gallery(items, 420);

export const Table: StoryObj = {
  name: "Стіл: стани",
  render: () => wide([
    figure(cardTable({ fan: true }), "початок: закрита картка, віяло"),
    figure(cardTable({ guess: 5, hint: "higher" }), "назвала 5: «більше»"),
    figure(cardTable({ guess: 9, hint: "lower", strip: [{ guess: 5, hint: "higher" }] }), "назвала 9: «менше», раніше 5"),
    figure(cardTable({ secret: "open", guess: 7, hint: "got", strip: [{ guess: 5, hint: "higher" }, { guess: 9, hint: "lower" }] }), "збіг: картка відкрита"),
    figure(cardTable({ secret: "open", guess: 5 }), "порівняння: відкрита «7», спроба 5"),
  ]),
};

export const One: StoryObj<CardTableOptions> = {
  name: "Стіл: один",
  args: { secret: "closed", guess: 5, hint: "higher" },
  argTypes: {
    secret: { name: "загадана", control: { type: "select", labels: { closed: "закрита", open: "відкрита" } }, options: ["closed", "open"] },
    guess: { name: "спроба", control: { type: "number" } },
    hint: { name: "підказка", control: { type: "select", labels: { higher: "більше", lower: "менше", got: "вгадала" } }, options: [undefined, "higher", "lower", "got"] },
    fan: { name: "віяло", control: "boolean" },
  },
  render: (options) => `<div style="max-width: 720px; padding: 24px">${cardTable(options)}</div>`,
};

export const HintCards: StoryObj = {
  name: "Картки підказок",
  render: () => gallery(KINDS.map((kind) => figure(`<svg viewBox="-60 -130 120 140" role="img" aria-label="Підказка «${HINTS[kind]}»">${hintCardShape(kind)}</svg>`, HINTS[kind])), 160),
};

export const Answers: StoryObj = {
  name: "Відповіді «так» і «ні»",
  render: () => gallery([figure(answerCard(true), "так"), figure(answerCard(false), "ні")], 170),
};

export const Actions: StoryObj = {
  name: "Картки-дії",
  render: () => wide([figure(actionCards(), "до відповіді"), figure(actionCards("if"), "«так»"), figure(actionCards("else"), "«ні»")]),
};

export const LoopPieces: StoryObj = {
  name: "Цикл: двері й стрілка",
  render: () => gallery([figure(loopArrow(), "знову"), figure(exitDoor(false), "вихід зачинено"), figure(exitDoor(true), "вихід відчинено"), figure(attemptCard(5), "спроба")], 170),
};
