import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../Stack'
import { Text } from './Text'

const meta = {
  title: 'Composants/Typographie/Text',
  component: Text,
  args: { children: 'Justification : Seul hôtel disponible près du salon' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['default', 'muted', 'danger', 'success'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    weight: { control: 'inline-radio', options: ['regular', 'strong'] },
  },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Tones: Story = {
  name: 'Tons',
  render: () => (
    <Stack gap="sm">
      <Text>Texte courant</Text>
      <Text tone="muted">Information secondaire</Text>
      <Text tone="danger">Refusée : Doublon avec la note de novembre</Text>
      <Text tone="success">Acceptée</Text>
    </Stack>
  ),
}

export const SmallMuted: Story = {
  name: 'Petit et discret',
  args: { as: 'p', size: 'sm', tone: 'muted', children: 'Données en mémoire : réinitialisées à chaque rechargement.' },
}

export const Strong: Story = { name: 'Gras', args: { weight: 'strong', children: 'Total déclaré' } }
