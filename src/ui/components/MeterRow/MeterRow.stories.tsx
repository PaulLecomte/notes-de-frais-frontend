import type { Meta, StoryObj } from '@storybook/react-vite'
import { formatAmount } from '../Amount'
import { Card } from '../Card'
import { Stack } from '../Stack'
import { MeterRow } from './MeterRow'

const meta = {
  title: 'Composants/Données/MeterRow',
  component: MeterRow,
  args: { label: 'Hôtel', value: 135, max: 135, displayValue: formatAmount(135) },
} satisfies Meta<typeof MeterRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const byCategory = { Repas: 18.9, Hôtel: 135, Transport: 42, Autre: 0 }
const max = Math.max(...Object.values(byCategory))

/** Plusieurs lignes partageant le même maximum forment un histogramme horizontal. */
export const Histogram: Story = {
  name: 'Histogramme',
  render: () => (
    <Card>
      <Stack gap="sm">
        <h2>Par catégorie</h2>
        {Object.entries(byCategory).map(([label, value]) => (
          <MeterRow key={label} label={label} value={value} max={max} displayValue={formatAmount(value)} />
        ))}
      </Stack>
    </Card>
  ),
}
