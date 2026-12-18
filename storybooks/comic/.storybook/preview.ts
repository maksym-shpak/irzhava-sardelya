import type { Preview } from "@storybook/html-vite";
import "../styles/screen.ts";

const preview: Preview = {
  parameters: {
    // Сторінку фарбують токени, тож власний перемикач тла Storybook лише заважав би.
    backgrounds: { disable: true },
    options: { storySort: { order: ["Основи", ["Кольори"], "Примітиви", "Блоки", "Сторінки"] } },
  },
};

export default preview;
