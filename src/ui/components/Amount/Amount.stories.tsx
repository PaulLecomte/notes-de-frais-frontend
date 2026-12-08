import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Stack } from '../Stack'
import { Amount } from './Amount'
import { formatAmount } from './formatAmount'

const meta = {
  title: 'Composants/Données/Amount',
  component: Amount,
  args: { value: 1234.5 },
} satisfies Meta<typeof Amount>

export default meta
type Story = StoryObj<typeof meta>

/** Format français ; l'espace avant « € » est insécable. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/1\s234,50\s€/)).toBeVisible()
  },
}

export const Strong: Story = { name: 'Mis en avant', args: { value: 42, strong: true } }

export const OtherCurrency: Story = { name: 'Autre devise', args: { value: 99.9, currency: 'USD' } }

/** Chiffres à chasse fixe : les montants s'alignent d'une ligne à l'autre. */
export const Column: Story = {
  name: 'En colonne',
  render: () => (
    <Stack gap="sm">
      <Amount value={18.9} />
      <Amount value={42} />
      <Amount value={135} />
      <Amount value={1111.11} />
    </Stack>
  ),
}

/** Au milieu d'une phrase : la fonction formatAmount, sans le style numérique. */
export const InText: Story = {
  name: 'Dans une phrase',
  render: () => (
    <p>
      2 dépense(s) · {formatAmount(60.9)} · remboursable {formatAmount(0)}
    </p>
  ),
}
