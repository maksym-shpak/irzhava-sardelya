import type { StorybookConfig } from "@storybook/html-vite";

const config: StorybookConfig = {
  framework: "@storybook/html-vite",
  stories: [
    "../foundations/**/*.stories.ts",
    "../primitives/**/*.stories.ts",
    "../blocks/**/*.stories.ts",
    "../pages/**/*.stories.ts",
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  core: { disableTelemetry: true },
};

export default config;
