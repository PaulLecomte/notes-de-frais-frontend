import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from 'react-router'
import { EmptyState } from './EmptyState'

const meta = {
  title: 'Composants/Retours/EmptyState',
  component: EmptyState,
  args: { children: "Aucune note pour l'instant." },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Un état vide propose, si possible, l'action qui le remplit. */
export const WithAction: Story = {
  name: 'Avec action',
  args: {
    children: (
      <>
        Aucune dépense dans cette note. <Link to="/">Ajouter une dépense</Link>
      </>
    ),
  },
}
