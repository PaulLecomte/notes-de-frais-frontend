import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { EmptyState } from '../EmptyState'
import { Section } from './Section'

const meta = {
  title: 'Composants/Mise en page/Section',
  component: Section,
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

/** Avec un titre : région nommée, que les lecteurs d'écran permettent d'atteindre directement. */
export const WithTitle: Story = {
  name: 'Avec titre',
  args: { title: 'Déjà remboursées', children: <EmptyState>Aucune.</EmptyState> },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region', { name: 'Déjà remboursées' })).toBeVisible()
  },
}

export const WithoutTitle: Story = {
  name: 'Sans titre',
  args: { children: <EmptyState>Bloc simplement espacé du précédent.</EmptyState> },
}
