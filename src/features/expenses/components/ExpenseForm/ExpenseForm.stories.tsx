import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test'
import type { ApiError } from '@/mocks/api'
import { ExpenseForm } from './ExpenseForm'

const meta = {
  title: 'Métier/Notes de frais/ExpenseForm',
  component: ExpenseForm,
  args: { onSubmit: fn(async () => undefined) },
} satisfies Meta<typeof ExpenseForm>

export default meta
type Story = StoryObj<typeof meta>

const receipt = new File(['%PDF-1.4'], 'facture.pdf', { type: 'application/pdf' })

export const Empty: Story = { name: 'Vide' }

/** Au-delà du plafond de la catégorie, la justification apparaît et devient obligatoire. */
export const OverCap: Story = {
  name: 'Au-delà du plafond',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.selectOptions(canvas.getByLabelText('Catégorie'), 'HOTEL')
    await userEvent.type(canvas.getByLabelText('Montant TTC (€)'), '120')
    await expect(canvas.queryByLabelText(/^Justification du dépassement/)).toBeNull()
    await userEvent.type(canvas.getByLabelText('Montant TTC (€)'), '.5')
    await expect(canvas.getByLabelText('Justification du dépassement (plafond 120 €)')).toBeRequired()
  },
}

/** Un formulaire complet transmet la dépense et son justificatif. */
export const Submit: Story = {
  name: 'Envoi',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText('Montant TTC (€)'), '18.9')
    await userEvent.upload(canvas.getByLabelText(/^Justificatif/), receipt)
    await userEvent.type(canvas.getByLabelText('Description'), 'Déjeuner avec un client')
    await expect(canvas.getByText('facture.pdf')).toBeVisible()
    // Un fichier posé par userEvent.upload ne satisfait pas l'attribut `required` du navigateur :
    // on déclenche l'envoi directement (la validation native est couverte par les tests E2E).
    fireEvent.submit(canvas.getByRole('button', { name: 'Ajouter à la note du mois' }).closest('form')!)
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'MEAL', amount: 18.9, description: 'Déjeuner avec un client' }),
      receipt,
    )
  },
}

const validationError: ApiError = {
  timestamp: '2026-12-10T10:00:00Z',
  status: 400,
  code: 'VALIDATION_ERROR',
  message: 'Données invalides',
  path: '/api/expenses/items',
  fields: { date: 'Une dépense de plus de 3 mois ne peut plus être déclarée' },
}

/** Une erreur de l'API est affichée en tête du formulaire, détaillée par champ. */
export const ApiValidationError: Story = {
  name: 'Erreur de l’API',
  args: { onSubmit: fn(() => Promise.reject(validationError)) },
  play: async (context) => {
    await Submit.play?.(context)
    const alert = await within(context.canvasElement).findByRole('alert')
    await expect(alert).toHaveTextContent('Une dépense de plus de 3 mois ne peut plus être déclarée')
    await waitFor(() =>
      expect(within(context.canvasElement).getByRole('button', { name: 'Ajouter à la note du mois' })).toBeEnabled(),
    )
  },
}
