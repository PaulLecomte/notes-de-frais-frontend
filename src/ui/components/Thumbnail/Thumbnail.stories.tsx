import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Inline } from '../Inline'
import { Thumbnail } from './Thumbnail'

const receipt =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260"><rect width="200" height="260" fill="#fff" stroke="#999"/><text x="20" y="40" font-family="monospace" font-size="14">TICKET</text><text x="20" y="220" font-family="monospace" font-size="14">TOTAL</text></svg>',
  )

const meta = {
  title: 'Composants/Données/Thumbnail',
  component: Thumbnail,
  args: { src: receipt, label: 'Voir le justificatif ticket.svg', onClick: fn() },
} satisfies Meta<typeof Thumbnail>

export default meta
type Story = StoryObj<typeof meta>

/** L'image est décorative (alt vide) : c'est le bouton qui porte le nom de l'action. */
export const Image: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Voir le justificatif ticket.svg' }))
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const Fallback: Story = {
  name: 'Sans aperçu (PDF)',
  args: { src: undefined, fallback: 'PDF', label: 'Voir le justificatif facture.pdf' },
}

/** Image pas encore disponible (téléchargement en cours) : la vignette est vide et l'annonce (aria-busy). */
export const Loading: Story = {
  name: 'Chargement',
  args: { src: undefined, loading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toHaveAttribute('aria-busy', 'true')
  },
}

export const Gallery: Story = {
  name: 'Galerie',
  render: (args) => (
    <Inline>
      <Thumbnail {...args} />
      <Thumbnail {...args} src={undefined} fallback="PDF" label="Voir le justificatif facture.pdf" />
    </Inline>
  ),
}
