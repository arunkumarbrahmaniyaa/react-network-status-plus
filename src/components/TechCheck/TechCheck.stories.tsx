import type { Meta, StoryObj } from "@storybook/react";
import { TechCheck } from "./TechCheck";

const meta: Meta<typeof TechCheck> = {
  title: "Tech Check/TechCheck",
  component: TechCheck
};

export default meta;

type Story = StoryObj<typeof TechCheck>;

export const Default: Story = {
  args: {
    autoStart: false,
    title: "Meeting readiness test"
  }
};
