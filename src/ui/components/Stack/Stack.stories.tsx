import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Stack } from './Stack'

const meta = {
  title: 'Composants/Mise en page/Stack',
  component: Stack,
  args: {
    children: (
      <>
        <Card>Déjeuner avec un client</Card>
        <Card>Train Paris – Lille</Card>
        <Card>Hôtel salon professionnel</Card>
      </>
    ),
  },
  argTypes: { gap: { control: 'inline-radio', options: ['md', 'sm'] } },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { name: 'Espacement réduit', args: { gap: 'sm' } }

/** Avec `as="ul"`, la pile devient une vraie liste (sans puces) : le nombre d'éléments est annoncé. */
export const AsList: Story = {
  name: 'Liste sémantique',
  render: () => (
    <Stack as="ul" gap="sm">
      <Card as="li">Déjeuner avec un client</Card>
      <Card as="li">Train Paris – Lille</Card>
    </Stack>
  ),
}
