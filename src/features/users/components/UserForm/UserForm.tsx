import { useState, type FormEvent } from 'react'
import { toApiError, type ApiError, type Role, type UserDto } from '@/api'
import { Alert, Button, SelectField, Stack, TextField } from '@/ui'
import { ACCOUNT_STATUS_LABELS, accountStatusOf, ROLE_LABELS, ROLES, type AccountStatus } from '../../labels'
import styles from './UserForm.module.scss'

export interface UserFormValues {
  email: string
  displayName: string
  role: Role
  enabled: boolean
  /** Mot de passe initial : création seulement. */
  password: string
}

export interface UserFormProps {
  /** Compte modifié ; absent pour une création. */
  user?: UserDto
  /**
   * Compte de l'administrateur connecté : rôle et statut verrouillés.
   * Se retirer ses propres droits couperait sa session en plein travail.
   */
  self?: boolean
  /** Enregistrement. Si la promesse est rejetée, l'erreur de l'API est affichée dans le formulaire. */
  onSubmit: (values: UserFormValues) => Promise<void>
}

const ROLE_OPTIONS = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
const STATUS_OPTIONS = (Object.keys(ACCOUNT_STATUS_LABELS) as AccountStatus[]).map((status) => ({
  value: status,
  label: ACCOUNT_STATUS_LABELS[status],
}))

type FieldName = 'email' | 'displayName' | 'password'

/** Erreurs de l'API réparties sur les champs concernés ; le reste est un message général. */
function splitError(error: ApiError): { fields: Partial<Record<FieldName, string>>; general: string | null } {
  if (error.code === 'EMAIL_ALREADY_USED') return { fields: { email: error.message }, general: null }
  if (error.fields) {
    const fields: Partial<Record<FieldName, string>> = {}
    const others: string[] = []
    Object.entries(error.fields).forEach(([field, message]) => {
      const text = message.charAt(0).toUpperCase() + message.slice(1)
      if (field === 'email' || field === 'displayName' || field === 'password') fields[field] = text
      else others.push(`${field} : ${message}`)
    })
    return { fields, general: others.length ? others.join(' · ') : null }
  }
  return { fields: {}, general: error.message }
}

/**
 * Formulaire d'un compte, en création ou en modification.
 * Les contraintes reprennent celles de l'API (longueurs, format de l'e-mail), qui les vérifie à nouveau.
 */
export function UserForm({ user, self = false, onSubmit }: UserFormProps) {
  const editing = user !== undefined
  const [values, setValues] = useState<UserFormValues>({
    email: user?.email ?? '',
    displayName: user?.displayName ?? '',
    role: user?.role ?? 'USER',
    enabled: user?.enabled ?? true,
    password: '',
  })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<ReturnType<typeof splitError>>({ fields: {}, general: null })

  const set = (patch: Partial<UserFormValues>) => setValues({ ...values, ...patch })

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setErrors({ fields: {}, general: null })
    try {
      await onSubmit(values)
    } catch (e) {
      setErrors(splitError(toApiError(e)))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack as="form" className={styles.form} onSubmit={handleSubmit}>
      {errors.general && <Alert tone="error">{errors.general}</Alert>}
      <TextField
        label="Nom affiché"
        value={values.displayName}
        onChange={(e) => set({ displayName: e.target.value })}
        error={errors.fields.displayName}
        required
        maxLength={100}
        autoComplete="off"
      />
      <TextField
        label="E-mail"
        type="email"
        value={values.email}
        onChange={(e) => set({ email: e.target.value })}
        error={errors.fields.email}
        required
        maxLength={255}
        autoComplete="off"
      />
      {!editing && (
        <TextField
          label="Mot de passe initial"
          type="password"
          hint="8 caractères minimum, à transmettre à la personne."
          value={values.password}
          onChange={(e) => set({ password: e.target.value })}
          error={errors.fields.password}
          required
          minLength={8}
          maxLength={100}
          autoComplete="new-password"
        />
      )}
      <SelectField<Role>
        label="Rôle"
        options={ROLE_OPTIONS}
        value={values.role}
        onValueChange={(role) => set({ role })}
        disabled={self}
        hint={self ? 'Vous ne pouvez pas changer votre propre rôle ni désactiver votre compte.' : undefined}
      />
      {editing && (
        <SelectField<AccountStatus>
          label="Statut du compte"
          options={STATUS_OPTIONS}
          value={accountStatusOf(values.enabled)}
          onValueChange={(status) => set({ enabled: status === 'enabled' })}
          disabled={self}
          hint={self ? undefined : 'Un compte désactivé ne peut plus se connecter.'}
        />
      )}
      <Button variant="primary" type="submit" loading={saving}>
        {saving ? 'Enregistrement…' : editing ? 'Enregistrer' : "Créer l'utilisateur"}
      </Button>
    </Stack>
  )
}
