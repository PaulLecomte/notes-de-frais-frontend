import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { UserRoleBadge } from './UserRoleBadge'

const meta = {
  title: 'Métier/Utilisateurs/UserRoleBadge',
  component: UserRoleBadge,
  args: { role: 'USER' },
} satisfies Meta<typeof UserRoleBadge>

export default meta
type Story = StoryObj<typeof meta>

export const User: Story = {
  name: 'Utilisateur',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Utilisateur')).toBeVisible()
  },
}

export const Admin: Story = { name: 'Administrateur', args: { role: 'ADMIN' } }
