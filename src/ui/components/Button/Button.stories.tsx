import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Inline } from '../Inline'
import { Button } from './Button'
import { ButtonLink } from './ButtonLink'

const meta = {
  title: 'Composants/Actions/Button',
  component: Button,
  args: { children: 'Enregistrer', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['secondary', 'primary', 'danger', 'ghost'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Secondary: Story = {}

export const Primary: Story = {
  args: { variant: 'primary', children: 'Soumettre au manager' },
}

export const Danger: Story = {
  args: { variant: 'danger', children: 'Supprimer' },
}

export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Annuler' },
}

export const Small: Story = {
  args: { size: 'sm', children: 'Modifier' },
}

export const Disabled: Story = {
  args: { variant: 'primary', disabled: true, children: 'Soumettre au manager' },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toBeDisabled()
    await userEvent.click(button, { pointerEventsCheck: 0 })
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** Pendant une action : bouton désactivé et `aria-busy`, le libellé est fourni par l'appelant. */
export const Loading: Story = {
  args: { variant: 'primary', loading: true, children: 'Connexion…' },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toBeDisabled()
    await expect(button).toHaveAttribute('aria-busy', 'true')
  },
}

export const Clickable: Story = {
  name: 'Clic',
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Enregistrer' })
    await expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const AllVariants: Story = {
  name: 'Toutes les variantes',
  render: (args) => (
    <Inline>
      <Button {...args} variant="primary">
        Primaire
      </Button>
      <Button {...args}>Secondaire</Button>
      <Button {...args} variant="danger">
        Danger
      </Button>
      <Button {...args} variant="ghost">
        Discret
      </Button>
      <Button {...args} variant="primary" size="sm">
        Petit primaire
      </Button>
      <Button {...args} variant="ghost" size="sm">
        Petit discret
      </Button>
    </Inline>
  ),
}

/** Même apparence, mais un lien : pour naviguer ou ouvrir un fichier. */
export const AsLink: Story = {
  name: 'ButtonLink',
  render: () => (
    <ButtonLink href="https://example.com/justificatif.pdf" target="_blank">
      Ouvrir le PDF
    </ButtonLink>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Ouvrir le PDF' })
    await expect(link).toHaveAttribute('rel', 'noreferrer')
  },
}
