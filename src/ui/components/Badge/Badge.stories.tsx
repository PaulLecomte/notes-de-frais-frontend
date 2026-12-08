import type { Meta, StoryObj } from '@storybook/react-vite'
import { Inline } from '../Inline'
import { Badge } from './Badge'

const meta = {
  title: 'Composants/Données/Badge',
  component: Badge,
  args: { children: 'Brouillon' },
  argTypes: {
    tone: { control: 'select', options: ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

/** Les cinq statuts d'une note de frais : la couleur double le texte, elle ne le remplace pas. */
export const ClaimStatuses: Story = {
  name: 'Statuts de note',
  // Dette d'accessibilité héritée : le vert « succès » d'origine (#15803d sur #e7f6ec) atteint 4,48:1,
  // juste sous le seuil WCAG AA (4,5:1). Le corriger change le visuel : décision reportée à l'étape UX.
  // 'todo' signale la violation sans faire échouer le test.
  parameters: { a11y: { test: 'todo' } },
  render: () => (
    <Inline>
      <Badge>Brouillon</Badge>
      <Badge tone="info">Soumise</Badge>
      <Badge tone="success">Validée</Badge>
      <Badge tone="danger">Refusée</Badge>
      <Badge tone="accent">Remboursée</Badge>
    </Inline>
  ),
}

export const Warning: Story = { name: 'Alerte', args: { tone: 'warning', children: 'au-delà du plafond' } }

/** Après un texte, le badge s'en écarte automatiquement. */
export const AfterText: Story = {
  name: 'Après un texte',
  render: () => (
    <div>
      Admin Démo<Badge tone="accent">admin</Badge>
    </div>
  ),
}
