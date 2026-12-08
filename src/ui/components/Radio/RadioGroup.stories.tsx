import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { RadioGroup } from './RadioGroup'

type Decision = 'accept' | 'refuse'

const decisions = [
  { value: 'accept', label: 'Accepter' },
  { value: 'refuse', label: 'Refuser' },
] as const

const meta = {
  title: 'Composants/Formulaires/RadioGroup',
  component: RadioGroup,
  args: {
    legend: 'Décision pour « Parking »',
    options: decisions,
    value: undefined,
    onValueChange: fn(),
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

/** Composant contrôlé ; aucune option n'est choisie au départ. */
export const Default: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Decision | undefined>(undefined)
    return (
      <RadioGroup<Decision>
        {...args}
        options={decisions}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          args.onValueChange(next)
        }}
      />
    )
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole('group', { name: 'Décision pour « Parking »' })
    await expect(within(group).getByRole('radio', { name: 'Accepter' })).not.toBeChecked()
    await userEvent.click(within(group).getByRole('radio', { name: 'Refuser' }))
    await expect(args.onValueChange).toHaveBeenCalledWith('refuse')
    await expect(within(group).getByRole('radio', { name: 'Refuser' })).toBeChecked()
  },
}

/**
 * Légende masquée quand le contexte visuel suffit (la ligne de dépense juste au-dessus) :
 * les lecteurs d'écran l'annoncent toujours, ce qui distingue les groupes d'une même page.
 */
export const HiddenLegend: Story = {
  name: 'Légende masquée',
  args: { hideLegend: true, value: 'accept' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('group', { name: 'Décision pour « Parking »' })).toBeVisible()
  },
}
