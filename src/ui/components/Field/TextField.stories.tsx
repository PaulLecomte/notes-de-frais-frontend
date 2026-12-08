import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { TextField } from './TextField'

const meta = {
  title: 'Composants/Formulaires/TextField',
  component: TextField,
  args: { label: 'Description' },
  argTypes: {
    type: { control: 'select', options: ['text', 'email', 'password', 'number', 'date'] },
  },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Description')
    await userEvent.type(input, 'Déjeuner client')
    await expect(input).toHaveValue('Déjeuner client')
  },
}

export const Email: Story = {
  args: { label: 'Email', type: 'email', autoComplete: 'email', required: true },
}

export const Amount: Story = {
  name: 'Montant',
  args: { label: 'Montant TTC (€)', type: 'number', min: 0.01, step: 0.01 },
}

export const DateInput: Story = {
  name: 'Date',
  args: { label: 'Date', type: 'date', defaultValue: '2026-12-10' },
}

/** L'aide est reliée au champ par aria-describedby : elle est lue avec le libellé. */
export const WithHint: Story = {
  name: 'Avec aide',
  args: { label: 'Montant TTC (€)', type: 'number', hint: 'Plafond repas : 25 €' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Montant TTC (€)')
    await expect(input).toHaveAccessibleDescription('Plafond repas : 25 €')
  },
}

/** Le champ en erreur est marqué invalide et le message est annoncé. */
export const WithError: Story = {
  name: 'En erreur',
  args: { label: 'Description', error: 'ne doit pas être vide', defaultValue: '' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Description')
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription('ne doit pas être vide')
  },
}

export const Disabled: Story = {
  args: { label: 'Email', defaultValue: 'alice@example.com', disabled: true },
}
