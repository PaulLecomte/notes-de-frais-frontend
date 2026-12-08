import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { Inline } from './Inline'

const meta = {
  title: 'Composants/Mise en page/Inline',
  component: Inline,
  args: {
    children: (
      <>
        <Button size="sm">Modifier</Button>
        <Button size="sm" variant="ghost">
          Supprimer
        </Button>
      </>
    ),
  },
  argTypes: { justify: { control: 'inline-radio', options: ['start', 'between', 'end'] } },
} satisfies Meta<typeof Inline>

export default meta
type Story = StoryObj<typeof meta>

export const Start: Story = {}

export const Between: Story = {
  name: 'Aux deux extrémités',
  args: {
    justify: 'between',
    children: (
      <>
        <span>Note de décembre 2026</span>
        <Badge tone="info">Soumise</Badge>
      </>
    ),
  },
}

export const End: Story = { name: 'En fin de ligne', args: { justify: 'end' } }
