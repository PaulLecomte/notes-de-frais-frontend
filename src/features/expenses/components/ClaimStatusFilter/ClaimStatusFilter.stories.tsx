import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { ClaimStatusFilter } from './ClaimStatusFilter'

const meta = {
  title: 'Métier/Notes de frais/ClaimStatusFilter',
  component: ClaimStatusFilter,
  args: { value: 'SUBMITTED', onChange: fn() },
} satisfies Meta<typeof ClaimStatusFilter>

export default meta
type Story = StoryObj<typeof meta>

/** Par défaut, le manager voit les notes à valider ; « Toutes » renvoie une chaîne vide. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Statut des notes' })
    await expect(select).toHaveDisplayValue('À valider')
    await userEvent.selectOptions(select, 'Toutes')
    await expect(args.onChange).toHaveBeenCalledWith('')
  },
}
