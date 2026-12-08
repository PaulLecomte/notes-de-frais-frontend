import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { EmptyState } from '../EmptyState'
import { PageHeader } from '../PageHeader'
import { AppLayout } from './AppLayout'

const navigation = [
  { to: '/', label: 'Mes notes', end: true },
  { to: '/review', label: 'Validation' },
  { to: '/stats', label: 'Statistiques' },
]

const meta = {
  title: 'Composants/Mise en page/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen', route: '/review' },
  args: {
    brand: 'Notes de frais',
    navigation,
    actions: (
      <>
        <span>Alice Martin</span>
        <Button variant="ghost" size="sm">
          Déconnexion
        </Button>
      </>
    ),
    children: (
      <>
        <PageHeader title="Notes de mon équipe" description="Ouvrez une note soumise pour la valider." />
        <EmptyState>Aucune note dans cette catégorie.</EmptyState>
      </>
    ),
  },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

/** L'entrée de la page courante est mise en évidence et annoncée (aria-current="page"). */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Menu principal' })
    await expect(within(nav).getByRole('link', { name: 'Validation' })).toHaveAttribute('aria-current', 'page')
    await expect(within(nav).getByRole('link', { name: 'Mes notes' })).not.toHaveAttribute('aria-current')
  },
}

export const Admin: Story = {
  name: 'Administrateur',
  args: {
    navigation: [...navigation, { to: '/reimbursements', label: 'Remboursements' }],
    actions: (
      <>
        <span>Admin Démo</span>
        <Badge tone="accent">admin</Badge>
        <Button variant="ghost" size="sm">
          Déconnexion
        </Button>
      </>
    ),
  },
  parameters: { route: '/reimbursements' },
}

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
