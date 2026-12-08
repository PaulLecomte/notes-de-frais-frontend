import { useState, type FormEvent } from 'react'
import { DemoAccounts, useAuth } from '@/features/auth'
import { api, toApiError } from '@/api'
import { Alert, AuthLayout, Button, Stack, TextField } from '@/ui'

export default function LoginPage() {
  const { login, sessionExpired } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Comptes de démonstration : fournis seulement par l'API bouchonnée
  const demoAccounts = api.auth.demoAccounts?.()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await api.auth.login(email, password)
      // La route /login redirige alors l'utilisateur connecté (voir App)
      login(res.user)
    } catch (e) {
      setError(toApiError(e).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Notes de frais" subtitle="Déclaration, validation et remboursement des frais professionnels">
      {error && <Alert tone="error">{error}</Alert>}
      {!error && sessionExpired && <Alert tone="info">Votre session a expiré. Reconnectez-vous pour continuer.</Alert>}

      <Stack as="form" onSubmit={onSubmit}>
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          // La connexion est l'unique tâche de la page : le focus va directement au premier champ.
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
        />
        <TextField
          label="Mot de passe"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button variant="primary" type="submit" loading={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </Button>
      </Stack>

      {demoAccounts && (
        <DemoAccounts
          accounts={demoAccounts}
          onSelect={(account) => {
            setEmail(account.email)
            setPassword(account.password)
          }}
        />
      )}
    </AuthLayout>
  )
}
