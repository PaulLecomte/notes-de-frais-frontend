import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextareaField } from './TextareaField'

const meta = {
  title: 'Composants/Formulaires/TextareaField',
  component: TextareaField,
  args: { label: 'Justification du dépassement (plafond 25 €)', maxLength: 500 },
} satisfies Meta<typeof TextareaField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithHint: Story = {
  name: 'Avec aide',
  args: { hint: '500 caractères maximum' },
}

export const WithError: Story = {
  name: 'En erreur',
  args: { error: 'est obligatoire au-delà du plafond de 25 €' },
}
