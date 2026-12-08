import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from '../Alert'
import { Button } from '../Button'
import { Stack } from '../Stack'
import { TextField } from '../Field'
import { AuthLayout } from './AuthLayout'

const loginForm = (
  <Stack as="form" onSubmit={(event) => event.preventDefault()}>
    <TextField label="Email" type="email" autoComplete="email" />
    <TextField label="Mot de passe" type="password" autoComplete="current-password" />
    <Button type="submit" variant="primary">
      Se connecter
    </Button>
  </Stack>
)

const meta = {
  title: 'Composants/Mise en page/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Notes de frais',
    subtitle: 'Déclaration, validation et remboursement des frais professionnels',
    children: loginForm,
  },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Login: Story = { name: 'Connexion' }

export const LoginError: Story = {
  name: 'Connexion en erreur',
  args: {
    children: (
      <>
        <Alert tone="error">Email ou mot de passe incorrect</Alert>
        {loginForm}
      </>
    ),
  },
}
