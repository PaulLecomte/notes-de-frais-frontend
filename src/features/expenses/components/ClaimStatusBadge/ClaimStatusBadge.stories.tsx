import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Inline } from '@/ui'
import { ClaimStatusBadge } from './ClaimStatusBadge'

const meta = {
  title: 'Métier/Notes de frais/ClaimStatusBadge',
  component: ClaimStatusBadge,
  args: { status: 'DRAFT' },
} satisfies Meta<typeof ClaimStatusBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Draft: Story = {
  name: 'Brouillon',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Brouillon')).toBeVisible()
  },
}

export const Submitted: Story = { name: 'Soumise', args: { status: 'SUBMITTED' } }

export const Rejected: Story = { name: 'Refusée', args: { status: 'REJECTED' } }

/** Tous les statuts. Le vert « Validée » hérite de la dette de contraste du Badge (4,48:1). */
export const AllStatuses: Story = {
  name: 'Tous les statuts',
  parameters: { a11y: { test: 'todo' } },
  render: () => (
    <Inline>
      <ClaimStatusBadge status="DRAFT" />
      <ClaimStatusBadge status="SUBMITTED" />
      <ClaimStatusBadge status="VALIDATED" />
      <ClaimStatusBadge status="REJECTED" />
      <ClaimStatusBadge status="REIMBURSED" />
    </Inline>
  ),
}
