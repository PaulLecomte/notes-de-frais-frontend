import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Pagination } from './Pagination'

const meta = {
  title: 'Composants/Navigation/Pagination',
  component: Pagination,
  args: { page: 1, totalPages: 3, onPageChange: fn() },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

/** Page du milieu : les deux sens sont possibles. Les numéros de page affichés commencent à 1. */
export const Middle: Story = {
  name: 'Page du milieu',
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 2 sur 3')
    await userEvent.click(canvas.getByRole('button', { name: 'Suivante' }))
    await expect(args.onPageChange).toHaveBeenLastCalledWith(2)
    await userEvent.click(canvas.getByRole('button', { name: 'Précédente' }))
    await expect(args.onPageChange).toHaveBeenLastCalledWith(0)
  },
}

export const First: Story = {
  name: 'Première page',
  args: { page: 0 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Précédente' })).toBeDisabled()
  },
}

export const Last: Story = {
  name: 'Dernière page',
  args: { page: 2 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Suivante' })).toBeDisabled()
  },
}

/** Une seule page : pas de pagination du tout. */
export const SinglePage: Story = {
  name: 'Une seule page',
  args: { page: 0, totalPages: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('navigation')).not.toBeInTheDocument()
  },
}
