import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileField, SelectField, TextareaField, TextField } from '../Field'
import { FormGrid } from './FormGrid'

const meta = {
  title: 'Composants/Formulaires/FormGrid',
  component: FormGrid,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FormGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Deux colonnes ; les champs `fullWidth` prennent toute la ligne. Une seule colonne sur mobile. */
export const ExpenseForm: Story = {
  name: 'Formulaire de dépense',
  args: {
    children: (
      <>
        <TextField label="Date" type="date" defaultValue="2026-12-10" />
        <SelectField
          label="Catégorie"
          options={[
            { value: 'MEAL', label: 'Repas (max 25 €)' },
            { value: 'TRANSPORT', label: 'Transport' },
          ]}
          value="MEAL"
          onValueChange={() => undefined}
        />
        <TextField label="Montant TTC (€)" type="number" />
        <FileField label="Justificatif (JPEG, PNG, PDF — 5 Mo)" accept="image/*" onFileSelect={() => undefined} />
        <TextField label="Description" fullWidth />
        <TextareaField label="Justification du dépassement (plafond 25 €)" fullWidth />
      </>
    ),
  },
}
