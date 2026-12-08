import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Grid } from './Grid'

const meta = {
  title: 'Composants/Mise en page/Grid',
  component: Grid,
  argTypes: { columns: { control: 'inline-radio', options: ['auto', 2] } },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

/** Deux colonnes égales ; une seule sous 720 px (essayer le viewport mobile). */
export const TwoColumns: Story = {
  name: 'Deux colonnes',
  args: {
    columns: 2,
    children: (
      <>
        <Card>Nouvelle dépense</Card>
        <Card>Mes notes</Card>
      </>
    ),
  },
}

export const Auto: Story = {
  name: 'Colonnes automatiques',
  args: {
    columns: 'auto',
    children: ['Repas', 'Hôtel', 'Transport', 'Autre', 'Parking'].map((label) => <Card key={label}>{label}</Card>),
  },
}
