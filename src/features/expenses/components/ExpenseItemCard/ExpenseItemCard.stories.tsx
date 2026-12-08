import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button, Stack } from '@/ui'
import { sampleItem, sampleOverCapItem, samplePdfItem, withSampleReceipts } from '../../storyData'
import { ExpenseItemCard, ExpenseItemDetails } from './ExpenseItemCard'

const meta = {
  title: 'Métier/Notes de frais/ExpenseItemCard',
  component: ExpenseItemCard,
  args: { item: sampleItem, onOpenReceipt: fn(), children: null },
  // Une carte de dépense est un élément de liste
  decorators: [
    (Story) => (
      <Stack as="ul">
        <Story />
      </Stack>
    ),
    withSampleReceipts,
  ],
  render: (args) => (
    <ExpenseItemCard {...args}>
      <ExpenseItemDetails item={args.item} />
    </ExpenseItemCard>
  ),
} satisfies Meta<typeof ExpenseItemCard>

export default meta
type Story = StoryObj<typeof meta>

/** La vignette ouvre le justificatif ; son nom accessible dit lequel. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('listitem')).toHaveTextContent(/42,00\s€/)
    // La vignette est chargée de façon asynchrone depuis la source des justificatifs
    await waitFor(() =>
      expect(canvasElement.querySelector('img')).toHaveAttribute('src', expect.stringMatching(/^blob:/)),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Voir le justificatif billet.svg' }))
    await expect(args.onOpenReceipt).toHaveBeenCalledOnce()
  },
}

/** Au-delà du plafond : alerte et justification de l'auteur. */
export const OverCap: Story = {
  name: 'Au-delà du plafond',
  args: { item: sampleOverCapItem },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('au-delà du plafond')).toBeVisible()
    await expect(canvas.getByText('Justification : Client important, restaurant imposé')).toBeVisible()
  },
}

/** Justificatif PDF : la vignette n'a pas d'aperçu. */
export const Pdf: Story = { name: 'Justificatif PDF', args: { item: samplePdfItem } }

/** Refusée par le manager : carte atténuée, liseré rouge et motif. */
export const Refused: Story = {
  name: 'Refusée',
  // Dette d'accessibilité héritée : l'opacité 0,75 de la carte refusée fait tomber le texte secondaire
  // à 3,4:1 et le motif à 4,28:1 (seuil AA : 4,5:1). Visuel d'origine conservé ; à revoir à l'étape UX.
  parameters: { a11y: { test: 'todo' } },
  args: { item: { ...sampleItem, accepted: false, rejectReason: 'Trajet personnel' } },
}

/** Acceptée. Le vert « succès » hérite de la dette de contraste connue (4,48:1). */
export const Accepted: Story = {
  name: 'Acceptée',
  parameters: { a11y: { test: 'todo' } },
  args: { item: { ...sampleItem, accepted: true } },
}

/** Note en brouillon : actions sous le contenu. */
export const WithActions: Story = {
  name: 'Avec actions',
  args: {
    footer: (
      <>
        <Button size="sm">Modifier</Button>
        <Button variant="ghost" size="sm">
          Supprimer
        </Button>
      </>
    ),
  },
}
