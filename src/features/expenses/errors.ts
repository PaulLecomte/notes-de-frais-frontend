import type { ApiError } from '@/mocks/api'

/** Message à afficher pour une erreur de l'API : le détail par champ s'il existe, sinon le message global. */
export function describeApiError(error: ApiError): string {
  return error.fields ? Object.values(error.fields).join(' · ') : error.message
}
