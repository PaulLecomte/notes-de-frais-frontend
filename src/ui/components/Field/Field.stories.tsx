import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Field } from './Field'

const meta = {
  title: 'Composants/Formulaires/Field',
  component: Field,
  args: {
    label: 'Couleur',
    hint: 'Contrôle sur mesure branché sur Field',
    children: (control) => <input type="color" defaultValue="#b45309" {...control} />,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Brique commune des champs : libellé, contrôle, aide et erreur reliés par les attributs ARIA. ' +
          'Préférer les champs prêts à l’emploi (TextField, SelectField…) ; Field sert pour un contrôle sur mesure, ' +
          'qui reçoit en paramètre les attributs à poser (id, classe, aria-describedby, aria-invalid).',
      },
    },
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const CustomControl: Story = {
  name: 'Contrôle sur mesure',
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Couleur')
    await expect(input).toHaveAccessibleDescription('Contrôle sur mesure branché sur Field')
  },
}
