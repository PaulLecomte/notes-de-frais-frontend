import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { DemoAccounts } from './DemoAccounts'

const meta = {
  title: 'Métier/Authentification/DemoAccounts',
  component: DemoAccounts,
  args: {
    onSelect: fn(),
    accounts: [
      { email: 'admin@example.com', password: 'admin123', displayName: 'Admin Démo', role: 'ADMIN' },
      {
        email: 'marc@example.com',
        password: 'marc123',
        displayName: 'Marc Lefèvre',
        role: 'USER',
        note: 'Manager d’Alice et Bob',
      },
      { email: 'alice@example.com', password: 'alice123', displayName: 'Alice Martin', role: 'USER' },
    ],
  },
} satisfies Meta<typeof DemoAccounts>

export default meta
type Story = StoryObj<typeof meta>

/** Un clic sur « Utiliser » transmet le compte de la ligne. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const row = canvas.getByRole('row', { name: /Alice Martin/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Utiliser' }))
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ email: 'alice@example.com' }))
  },
}
