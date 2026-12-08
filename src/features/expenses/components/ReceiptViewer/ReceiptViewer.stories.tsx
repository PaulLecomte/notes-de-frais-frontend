import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import type { ItemDto } from '@/mocks/api'
import { Thumbnail } from '@/ui'
import { sampleItem, samplePdfItem } from '../../storyData'
import { ReceiptViewer } from './ReceiptViewer'

const meta = {
  title: 'Métier/Notes de frais/ReceiptViewer',
  component: ReceiptViewer,
  args: { item: sampleItem, onClose: fn() },
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
  // Fenêtre contrôlée : ouverte depuis la vignette, comme dans le détail d'une note
  render: function Render(args) {
    const [open, setOpen] = useState<ItemDto | null>(null)
    return (
      <>
        <Thumbnail
          src={args.item?.receiptType.startsWith('image/') ? args.item.receiptUrl : undefined}
          fallback="PDF"
          label={`Voir le justificatif ${args.item?.receiptName}`}
          onClick={() => setOpen(args.item)}
        />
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
    await expect(within(dialog).getByRole('img', { name: 'Justificatif billet.svg' })).toBeVisible()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull())
    await expect(args.onClose).toHaveBeenCalledOnce()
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
    await expect(within(dialog).getByRole('link', { name: 'Ouvrir le PDF' })).toHaveAttribute('target', '_blank')
  },
}
