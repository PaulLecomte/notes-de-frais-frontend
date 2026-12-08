import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Inline } from '../Inline'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Composants/Mise en page/PageHeader',
  component: PageHeader,
  args: {
    title: 'Mes notes de frais',
    description: 'Une note par mois. Ajoutez vos dépenses puis soumettez la note à votre manager.',
  },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = {
  name: 'Avec action',
  args: {
    title: 'Note de décembre 2026',
    description: 'Alice Martin · Brouillon',
    actions: <Button variant="primary">Soumettre au manager</Button>,
  },
}

export const WithControls: Story = {
  name: 'Avec navigation',
  args: {
    title: 'Statistiques 2026',
    description: 'Montants déclarés, hors dépenses refusées.',
    actions: (
      <Inline>
        <Button size="sm">← 2025</Button>
        <Button size="sm">2027 →</Button>
      </Inline>
    ),
  },
}

export const TitleOnly: Story = { name: 'Titre seul', args: { description: undefined } }
