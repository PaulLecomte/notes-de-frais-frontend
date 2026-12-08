import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Button } from '@/ui'
import { ClaimTotals } from './ClaimTotals'

const meta = {
  title: 'Métier/Notes de frais/ClaimTotals',
  component: ClaimTotals,
  args: { total: 60.9 },
} satisfies Meta<typeof ClaimTotals>

export default meta
type Story = StoryObj<typeof meta>

/** Note pas encore revue : seul le total déclaré est connu. */
export const Declared: Story = {
  name: 'Total déclaré',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText(/Total déclaré/)).toHaveTextContent(/60,90\s€/)
    await expect(canvas.queryByText(/Remboursable/)).toBeNull()
  },
}

export const Reviewed: Story = { name: 'Note revue', args: { reimbursable: 42 } }

export const WithAction: Story = {
  name: 'Avec action',
  args: {
    action: (
      <Button variant="primary" disabled>
        Enregistrer la revue
      </Button>
    ),
  },
}
