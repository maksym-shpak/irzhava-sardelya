import type { Meta, StoryObj } from "@storybook/html-vite";
import { rocketSvg } from "./Rocket.ts";

const meta: Meta = { title: "Примітиви/Ракета" };
export default meta;

export const Mail: StoryObj = {
  name: "Поштова ракета",
  render: () => `<div style="width: 140px; margin: 32px">${rocketSvg()}</div>`,
};
