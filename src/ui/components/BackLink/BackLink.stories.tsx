import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { BackLink } from './BackLink'

const meta = {
  title: 'Composants/Navigation/BackLink',
  component: BackLink,
  args: { to: '/review' },
} satisfies Meta<typeof BackLink>

export default meta
type Story = StoryObj<typeof meta>

/** La flèche est décorative : le lien est annoncé « Retour ». */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Retour' })
    await expect(link).toHaveAttribute('href', '/review')
  },
}

export const CustomLabel: Story = {
  name: 'Libellé personnalisé',
  args: { to: '/', children: 'Mes notes' },
}
