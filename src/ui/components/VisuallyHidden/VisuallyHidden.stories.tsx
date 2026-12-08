import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Button } from '../Button'
import { VisuallyHidden } from './VisuallyHidden'

const meta = {
  title: 'Composants/Typographie/VisuallyHidden',
  component: VisuallyHidden,
  args: { children: 'pour la dépense « Parking »' },
} satisfies Meta<typeof VisuallyHidden>

export default meta
type Story = StoryObj<typeof meta>

/** Complète un libellé trop court hors contexte : « Supprimer » devient « Supprimer pour la dépense Parking ». */
export const InButton: Story = {
  name: 'Précision dans un bouton',
  render: (args) => (
    <Button size="sm">
      Supprimer <VisuallyHidden {...args} />
    </Button>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Supprimer pour la dépense « Parking »' }),
    ).toBeVisible()
  },
}
