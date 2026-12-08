import type { Meta, StoryObj } from '@storybook/react-vite'
import { Radio } from './Radio'

const meta = {
  title: 'Composants/Formulaires/Radio',
  component: Radio,
  args: { label: 'Accepter', name: 'decision' },
  parameters: {
    docs: {
      description: {
        component: 'Bouton radio isolé. Dans une interface, utiliser RadioGroup qui nomme la question posée.',
      },
    },
  },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = { name: 'Non coché' }

export const Checked: Story = { name: 'Coché', args: { defaultChecked: true } }

export const Disabled: Story = { name: 'Désactivé', args: { disabled: true } }
