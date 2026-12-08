import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { alice, sampleUsers } from '../../storyData'
import { UsersTable } from './UsersTable'

const meta = {
  title: 'Métier/Utilisateurs/UsersTable',
  component: UsersTable,
  args: { users: sampleUsers, currentUserId: 'u-admin', onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof UsersTable>

export default meta
type Story = StoryObj<typeof meta>

/** Les actions d'une ligne s'appliquent à sa personne ; on ne supprime pas son propre compte. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('table', { name: 'Utilisateurs' })).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: 'Modifier Alice Martin' }))
    await expect(args.onEdit).toHaveBeenCalledWith(alice)
    await userEvent.click(canvas.getByRole('button', { name: 'Supprimer Alice Martin' }))
    await expect(args.onDelete).toHaveBeenCalledWith(alice)

    const me = canvas.getByRole('row', { name: /Admin Démo/ })
    await expect(within(me).getByText('(vous)')).toBeVisible()
    await expect(within(me).queryByRole('button', { name: /^Supprimer/ })).not.toBeInTheDocument()
  },
}

export const SingleUser: Story = { name: 'Un seul compte', args: { users: [alice], currentUserId: 'u-admin' } }
