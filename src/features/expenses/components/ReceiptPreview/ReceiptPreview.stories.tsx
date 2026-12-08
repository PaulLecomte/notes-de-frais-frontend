import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { sampleReceiptUrl } from '../../storyData'
import { ReceiptPreview } from './ReceiptPreview'

const meta = {
  title: 'Métier/Notes de frais/ReceiptPreview',
  component: ReceiptPreview,
  args: { fileName: 'ticket.svg', src: sampleReceiptUrl },
} satisfies Meta<typeof ReceiptPreview>

export default meta
type Story = StoryObj<typeof meta>

export const Image: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Aperçu du justificatif' })).toBeVisible()
  },
}

/** Un PDF n'a pas d'aperçu : seul son nom est affiché, l'icône est décorative. */
export const Pdf: Story = {
  name: 'PDF',
  args: { fileName: 'facture.pdf', src: null },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('facture.pdf')).toBeVisible()
  },
}
