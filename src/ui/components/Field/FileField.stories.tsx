import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { FileField } from './FileField'

const meta = {
  title: 'Composants/Formulaires/FileField',
  component: FileField,
  args: {
    label: 'Justificatif (JPEG, PNG, PDF — 5 Mo)',
    accept: 'image/jpeg,image/png,application/pdf',
    onFileSelect: fn(),
  },
} satisfies Meta<typeof FileField>

export default meta
type Story = StoryObj<typeof meta>

/** Le composant renvoie directement le fichier choisi, pas l'événement. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const input = within(canvasElement).getByLabelText(/^Justificatif/)
    const file = new File(['ticket'], 'ticket.png', { type: 'image/png' })
    await userEvent.upload(input, file)
    await expect(args.onFileSelect).toHaveBeenCalledWith(file)
  },
}

export const Required: Story = {
  name: 'Obligatoire',
  args: { required: true },
}

export const WithError: Story = {
  name: 'En erreur',
  args: { error: 'Type de fichier non accepté : JPEG, PNG ou PDF' },
}
