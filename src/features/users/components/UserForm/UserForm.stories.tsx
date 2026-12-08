import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import type { ApiError } from '@/api'
import { admin, bob } from '../../storyData'
import { UserForm } from './UserForm'

const meta = {
  title: 'Métier/Utilisateurs/UserForm',
  component: UserForm,
  args: { onSubmit: fn(async () => undefined) },
} satisfies Meta<typeof UserForm>

export default meta
type Story = StoryObj<typeof meta>

function apiError(status: number, code: string, message: string, fields?: Record<string, string>): ApiError {
  return { timestamp: '2026-12-10T09:00:00Z', status, code, message, path: '/api/users', fields }
}

/** Création : mot de passe initial, pas de statut (un nouveau compte est actif). */
export const Create: Story = {
  name: 'Création',
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByLabelText('Statut du compte')).toBeNull()
    await userEvent.type(canvas.getByLabelText('Nom affiché'), 'Chloé Petit')
    await userEvent.type(canvas.getByLabelText('E-mail'), 'chloe@example.com')
    await userEvent.type(canvas.getByLabelText('Mot de passe initial'), 'motdepasse123')
    await userEvent.selectOptions(canvas.getByLabelText('Rôle'), 'ADMIN')
    await userEvent.click(canvas.getByRole('button', { name: "Créer l'utilisateur" }))
    await expect(args.onSubmit).toHaveBeenCalledWith({
      displayName: 'Chloé Petit',
      email: 'chloe@example.com',
      password: 'motdepasse123',
      role: 'ADMIN',
      enabled: true,
    })
  },
}

/** Modification : champs préremplis, statut modifiable, pas de mot de passe. */
export const Edit: Story = {
  name: 'Modification',
  args: { user: bob },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByLabelText('Mot de passe initial')).toBeNull()
    await expect(canvas.getByLabelText('Statut du compte')).toHaveValue('disabled')
    await userEvent.selectOptions(canvas.getByLabelText('Statut du compte'), 'enabled')
    await userEvent.click(canvas.getByRole('button', { name: 'Enregistrer' }))
    await expect(args.onSubmit).toHaveBeenCalledWith(expect.objectContaining({ email: bob.email, enabled: true }))
  },
}

/** Son propre compte : rôle et statut verrouillés, avec l'explication. */
export const Self: Story = {
  name: 'Son propre compte',
  args: { user: admin, self: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByLabelText('Rôle')).toBeDisabled()
    await expect(canvas.getByLabelText('Statut du compte')).toBeDisabled()
    await expect(canvas.getByLabelText('Rôle')).toHaveAccessibleDescription(/votre propre rôle/)
  },
}

/** Erreurs de validation de l'API : chacune sous son champ. */
export const ValidationErrors: Story = {
  name: 'Erreurs de validation',
  args: {
    onSubmit: fn(async () => {
      throw apiError(400, 'VALIDATION_ERROR', 'Données invalides', {
        email: 'doit être une adresse électronique syntaxiquement correcte',
        password: 'la taille doit être comprise entre 8 et 100',
      })
    }),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText('Nom affiché'), 'Chloé')
    await userEvent.type(canvas.getByLabelText('E-mail'), 'chloe@example')
    await userEvent.type(canvas.getByLabelText('Mot de passe initial'), 'motdepasse')
    await userEvent.click(canvas.getByRole('button', { name: "Créer l'utilisateur" }))
    await expect(await canvas.findByLabelText('E-mail')).toHaveAccessibleDescription(
      'Doit être une adresse électronique syntaxiquement correcte',
    )
    await expect(canvas.getByLabelText('E-mail')).toBeInvalid()
  },
}

/** E-mail déjà pris (409) : l'erreur s'affiche sous le champ E-mail. */
export const EmailAlreadyUsed: Story = {
  name: 'E-mail déjà utilisé',
  args: {
    user: bob,
    onSubmit: fn(async () => {
      throw apiError(409, 'EMAIL_ALREADY_USED', 'Cet email est déjà utilisé')
    }),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Enregistrer' }))
    await expect(await canvas.findByText('Cet email est déjà utilisé')).toBeVisible()
    await expect(canvas.getByLabelText('E-mail')).toBeInvalid()
  },
}

/** Règle métier refusée (409 LAST_ADMIN_REQUIRED) : message général. */
export const LastAdmin: Story = {
  name: 'Dernier administrateur',
  args: {
    user: { ...admin, id: 'u-other-admin', displayName: 'Autre Admin' },
    onSubmit: fn(async () => {
      throw apiError(409, 'LAST_ADMIN_REQUIRED', "L'application doit conserver au moins un administrateur actif")
    }),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.selectOptions(canvas.getByLabelText('Rôle'), 'USER')
    await userEvent.click(canvas.getByRole('button', { name: 'Enregistrer' }))
    await expect(await canvas.findByRole('alert')).toHaveTextContent('au moins un administrateur actif')
  },
}
