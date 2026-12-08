import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { formatAmount } from '../Amount'
import { Kpi, KpiList } from './Kpi'

const meta = {
  title: 'Composants/Données/Kpi',
  component: Kpi,
  subcomponents: { KpiList },
  args: { value: formatAmount(195.9), label: "Total de l'année" },
  decorators: [
    (Story) => (
      <KpiList>
        <Story />
      </KpiList>
    ),
  ],
} satisfies Meta<typeof Kpi>

export default meta
type Story = StoryObj<typeof meta>

/** Libellé et valeur forment une paire terme / définition : ils sont lus ensemble. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('term')).toHaveTextContent("Total de l'année")
    await expect(canvas.getByRole('definition')).toHaveTextContent(/195,90/)
  },
}

export const Several: Story = {
  name: 'Plusieurs chiffres',
  render: () => (
    <>
      <Kpi value={formatAmount(195.9)} label="Total de l'année" />
      <Kpi value="3" label="Notes soumises" />
      <Kpi value="92 %" label="Montant accepté" />
    </>
  ),
}
