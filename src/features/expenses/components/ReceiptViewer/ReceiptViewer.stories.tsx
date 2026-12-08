import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import type { ItemDto } from '@/api'
import { Button } from '@/ui'
import { ReceiptLoaderContext, type ReceiptLoader } from '../../receipts'
import { sampleItem, samplePdfItem, withSampleReceipts } from '../../storyData'
import { ReceiptViewer } from './ReceiptViewer'

const failingLoader: ReceiptLoader = () => Promise.reject(new Error('404'))

const meta = {
  title: 'Métier/Notes de frais/ReceiptViewer',
  component: ReceiptViewer,
  args: { item: sampleItem, onClose: fn() },
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
  decorators: [withSampleReceipts],
  // Fenêtre contrôlée : l'appelant l'ouvre et la referme
  render: function Render(args) {
    const [open, setOpen] = useState<ItemDto | null>(null)
    return (
      <>
        <Button onClick={() => setOpen(args.item)}>Voir le justificatif {args.item?.receiptName}</Button>
        <ReceiptViewer
          item={open}
          onClose={() => {
            setOpen(null)
            args.onClose()
          }}
        />
      </>
    )
  },
} satisfies Meta<typeof ReceiptViewer>

export default meta
type Story = StoryObj<typeof meta>

/** Image : affichée en grand, la fenêtre porte le nom du fichier. */
export const Image: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Voir le justificatif billet.svg' }))
    const dialog = await canvas.findByRole('dialog', { name: 'billet.svg' })
    // Le fichier est téléchargé à l'ouverture, puis affiché par une URL locale
    const image = await within(dialog).findByRole('img', { name: 'Justificatif billet.svg' })
    await expect(image).toHaveAttribute('src', expect.stringMatching(/^blob:/))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }))
    // L'événement `close` du <dialog> est asynchrone : on attend qu'il ait prévenu l'appelant
    await waitFor(() => expect(args.onClose).toHaveBeenCalledOnce())
    await expect(canvas.queryByRole('dialog')).toBeNull()
  },
}

/** PDF : lien vers le fichier, ouvert dans un nouvel onglet. */
export const Pdf: Story = {
  name: 'PDF',
  args: { item: samplePdfItem },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Voir le justificatif facture.pdf' }))
    const dialog = await canvas.findByRole('dialog', { name: 'facture.pdf' })
    const link = await within(dialog).findByRole('link', { name: 'Ouvrir le PDF' })
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('href', expect.stringMatching(/^blob:/))
  },
}

/** Fichier illisible ou accès refusé : un message remplace le justificatif. */
export const LoadError: Story = {
  name: 'Échec du chargement',
  decorators: [
    (Story) => (
      <ReceiptLoaderContext value={failingLoader}>
        <Story />
      </ReceiptLoaderContext>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Voir le justificatif billet.svg' }))
    const dialog = await canvas.findByRole('dialog', { name: 'billet.svg' })
    await expect(await within(dialog).findByRole('alert')).toHaveTextContent("Le justificatif n'a pas pu être chargé.")
  },
}
