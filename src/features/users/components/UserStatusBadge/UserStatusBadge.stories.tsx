import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { UserStatusBadge } from './UserStatusBadge'

const meta = {
  title: 'Métier/Utilisateurs/UserStatusBadge',
  component: UserStatusBadge,
  args: { enabled: true },
} satisfies Meta<typeof UserStatusBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Enabled: Story = {
  name: 'Actif',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Actif')).toBeVisible()
  },
}

/** Un compte désactivé ne peut plus se connecter. */
export const Disabled: Story = { name: 'Désactivé', args: { enabled: false } }
