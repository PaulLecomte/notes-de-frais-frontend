import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { ProgressBar } from './ProgressBar'

const meta = {
  title: 'Composants/Données/ProgressBar',
  component: ProgressBar,
  args: { value: 60, max: 100, label: 'Repas' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['accent', 'success', 'danger'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    value: { control: { type: 'range', min: 0, max: 100 } },
  },
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Repas' })
    await expect(bar).toHaveAttribute('value', '60')
  },
}

export const Success: Story = { name: 'Succès', args: { tone: 'success', value: 90 } }

export const Danger: Story = { args: { tone: 'danger', value: 100 } }

export const Large: Story = { name: 'Épaisse', args: { size: 'lg' } }

export const Empty: Story = { name: 'Vide', args: { value: 0 } }
