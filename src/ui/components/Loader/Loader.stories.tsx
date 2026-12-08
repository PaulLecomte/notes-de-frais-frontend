import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Loader } from './Loader'

const meta = {
  title: 'Composants/Retours/Loader',
  component: Loader,
} satisfies Meta<typeof Loader>

export default meta
type Story = StoryObj<typeof meta>

/** Annoncé poliment par les lecteurs d'écran (role="status"). L'animation s'arrête si l'utilisateur réduit les animations. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Chargement…')
  },
}

export const CustomLabel: Story = { name: 'Libellé personnalisé', args: { label: 'Envoi du justificatif…' } }
