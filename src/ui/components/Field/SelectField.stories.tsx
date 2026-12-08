import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { SelectField } from './SelectField'

const categories = [
  { value: 'MEAL', label: 'Repas (max 25 €)' },
  { value: 'HOTEL', label: 'Hôtel (max 120 €)' },
  { value: 'TRANSPORT', label: 'Transport' },
  { value: 'OTHER', label: 'Autre' },
] as const

type Category = (typeof categories)[number]['value']

const meta = {
  title: 'Composants/Formulaires/SelectField',
  component: SelectField,
  args: { label: 'Catégorie', options: categories, value: 'MEAL', onValueChange: fn() },
} satisfies Meta<typeof SelectField>

export default meta
type Story = StoryObj<typeof meta>

/** Composant contrôlé : la valeur choisie remonte typée (ici `Category`) par onValueChange. */
export const Default: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Category>('MEAL')
    return (
      <SelectField<Category>
        {...args}
        options={categories}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          args.onValueChange(next)
        }}
      />
    )
  },
  play: async ({ args, canvasElement }) => {
    const select = within(canvasElement).getByLabelText('Catégorie')
    await userEvent.selectOptions(select, 'Hôtel (max 120 €)')
    await expect(args.onValueChange).toHaveBeenCalledWith('HOTEL')
    await expect(select).toHaveValue('HOTEL')
  },
}

export const WithError: Story = {
  name: 'En erreur',
  args: { error: 'est obligatoire' },
}
