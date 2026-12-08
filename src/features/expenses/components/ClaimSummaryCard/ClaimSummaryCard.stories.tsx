import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { sampleClaim } from '../../storyData'
import { ClaimSummaryCard, ClaimSummaryList } from './ClaimSummaryCard'

const meta = {
  title: 'Métier/Notes de frais/ClaimSummaryCard',
  component: ClaimSummaryCard,
  args: { claim: sampleClaim },
} satisfies Meta<typeof ClaimSummaryCard>

export default meta
type Story = StoryObj<typeof meta>

/** Toute la carte est un lien vers le détail de la note. */
export const Draft: Story = {
  name: 'Brouillon',
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /décembre 2026/ })
    await expect(link).toHaveAttribute('href', '/claims/c-1')
    await expect(link).toHaveTextContent(/2 dépense\(s\) · 60,90\s€/)
  },
}

/** Une note remboursée affiche aussi le montant remboursable (lignes acceptées). */
export const Reimbursed: Story = {
  name: 'Remboursée',
  args: { claim: { ...sampleClaim, id: 'c-2', month: '2026-11', status: 'REIMBURSED', reimbursable: 42 } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveTextContent(/remboursable 42,00\s€/)
  },
}

export const List: Story = {
  name: 'Liste de notes',
  render: () => (
    <ClaimSummaryList
      claims={[
        sampleClaim,
        { ...sampleClaim, id: 'c-2', month: '2026-11', status: 'SUBMITTED', itemCount: 1, total: 135 },
        { ...sampleClaim, id: 'c-3', month: '2026-10', status: 'REJECTED', itemCount: 3, total: 87.4 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(3)
  },
}
