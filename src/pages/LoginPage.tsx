import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { DemoAccounts, useAuth } from '@/features/auth'
import { mockApi, type ApiError } from '@/mocks/api'
import { Alert, AuthLayout, Button, Stack, TextField } from '@/ui'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = mockApi.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi.login(email, password)
      login(res.user)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Notes de frais" subtitle="Déclaration, validation et remboursement des frais professionnels">
      {error && <Alert tone="error">{error}</Alert>}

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

      <DemoAccounts
        accounts={accounts}
        onSelect={(account) => {
          setEmail(account.email)
          setPassword(account.password)
        }}
      />
    </AuthLayout>
  )
}
