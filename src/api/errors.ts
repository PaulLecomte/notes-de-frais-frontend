import type { ApiError } from './types'

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as ApiError).status === 'number' &&
    typeof (value as ApiError).code === 'string' &&
    typeof (value as ApiError).message === 'string'
  )
}

/**
 * Ramène toute erreur attrapée au format de l'API : une erreur imprévue (bogue, réponse illisible)
 * devient une ApiError générique au lieu de faire planter l'affichage du message.
 */
export function toApiError(error: unknown, path = ''): ApiError {
  if (isApiError(error)) return error
  return {
    timestamp: new Date().toISOString(),
    status: 0,
    code: 'UNEXPECTED_ERROR',
    message: 'Une erreur inattendue est survenue. Réessayez.',
    path,
  }
}
