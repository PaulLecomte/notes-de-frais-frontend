import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Stack } from '@/ui'
import { sampleItem, sampleOverCapItem, withSampleReceipts } from '../../storyData'
import { ExpenseItemCard } from '../ExpenseItemCard'
import { ExpenseItemEditor } from './ExpenseItemEditor'

const meta = {
  title: 'Métier/Notes de frais/ExpenseItemEditor',
  component: ExpenseItemEditor,
  args: { item: sampleItem, onSave: fn(), onCancel: fn() },
  // Présenté comme dans l'application : dans la carte de la dépense
  decorators: [
    (Story, { args }) => (
      <Stack as="ul">
        <ExpenseItemCard item={args.item} onOpenReceipt={fn()}>
          <Story />
        </ExpenseItemCard>
      </Stack>
    ),
    withSampleReceipts,
  ],
} satisfies Meta<typeof ExpenseItemEditor>

export default meta
type Story = StoryObj<typeof meta>

/** Les champs sont pré-remplis ; l'enregistrement transmet la dépense modifiée, sans nouveau justificatif. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const amount = canvas.getByRole('spinbutton', { name: 'Montant TTC (€)' })
    await expect(amount).toHaveValue(42)
    await userEvent.clear(amount)
    await userEvent.type(amount, '45')
    await userEvent.click(canvas.getByRole('button', { name: 'Enregistrer' }))
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ amount: 45, category: 'TRANSPORT' }), null)
  },
}

/** Au-delà du plafond, le champ de justification apparaît. */
export const OverCap: Story = {
  name: 'Au-delà du plafond',
  args: { item: sampleOverCapItem },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Justification du dépassement' })).toHaveValue(
      'Client important, restaurant imposé',
    )
  },
}

export const Cancel: Story = {
  name: 'Annulation',
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Annuler' }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await expect(args.onSave).not.toHaveBeenCalled()
  },
}
