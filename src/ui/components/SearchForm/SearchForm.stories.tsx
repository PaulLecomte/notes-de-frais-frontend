import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { SearchForm } from './SearchForm'

const meta = {
  title: 'Composants/Formulaires/SearchForm',
  component: SearchForm,
  args: { label: 'Rechercher un utilisateur', placeholder: 'Nom ou e-mail', onSearch: fn() },
} satisfies Meta<typeof SearchForm>

export default meta
type Story = StoryObj<typeof meta>

/** La recherche part à la validation (Entrée ou bouton), sans les espaces autour du texte. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const field = canvas.getByRole('searchbox', { name: 'Rechercher un utilisateur' })
    await expect(canvas.getByRole('search', { name: 'Rechercher un utilisateur' })).toBeVisible()

    await userEvent.type(field, '  alice {enter}')
    await expect(args.onSearch).toHaveBeenLastCalledWith('alice')

    await userEvent.clear(field)
    await userEvent.click(canvas.getByRole('button', { name: 'Rechercher' }))
    await expect(args.onSearch).toHaveBeenLastCalledWith('')
  },
}

/** Recherche déjà en cours, rappelée dans le champ. */
export const WithValue: Story = { name: 'Avec une valeur', args: { defaultValue: 'martin' } }
