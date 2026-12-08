import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Badge } from '../Badge'
import { Card, CardLink, CardMeta, CardTitle } from './Card'

const meta = {
  title: 'Composants/Mise en page/Card',
  component: Card,
  subcomponents: { CardTitle, CardMeta, CardLink },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <>
        <CardTitle>Déjeuner avec un client</CardTitle>
        <CardMeta>03/12/2026 · Repas</CardMeta>
      </>
    ),
  },
}

export const WithBadge: Story = {
  name: 'Avec badge',
  args: {
    children: (
      <>
        <CardTitle>Hôtel salon professionnel</CardTitle>
        <CardMeta>
          12/11/2026 · Hôtel <Badge tone="warning">au-delà du plafond</Badge>
        </CardMeta>
      </>
    ),
  },
}

/** Toute la carte est un lien (un seul arrêt de tabulation), avec un retour visuel au survol. */
export const Link: Story = {
  name: 'Carte lien',
  render: () => (
    <CardLink to="/claims/c-1">
      <CardTitle>décembre 2026</CardTitle>
      <CardMeta>2 dépense(s) · 60,90 €</CardMeta>
      <Badge>Brouillon</Badge>
    </CardLink>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /décembre 2026/ })
    await expect(link).toHaveAttribute('href', '/claims/c-1')
  },
}
