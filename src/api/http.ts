import { isApiError } from './errors'
import { session } from './session'
import type { ApiError } from './types'

/**
 * Préfixe des URL de l'API. Vide par défaut : l'application appelle /api sur sa propre origine,
 * et le serveur (proxy Vite en développement, nginx en production) relaie vers le backend.
 * Pas d'appel direct au backend, donc pas de CORS à configurer côté API.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

type Query = Record<string, string | number | undefined>

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  query?: Query
  /** Corps JSON. */
  json?: unknown
  /** Corps multipart (fichiers). Le navigateur fixe lui-même l'en-tête Content-Type et sa frontière. */
  form?: FormData
  /** Envoie le jeton d'accès (par défaut). false pour les routes publiques (connexion). */
  authenticated?: boolean
}

function apiError(path: string, status: number, code: string, message: string): ApiError {
  return { timestamp: new Date().toISOString(), status, code, message, path }
}

function url(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) params.set(key, String(value))
  })
  const search = params.toString()
  return `${BASE_URL}${path}${search ? `?${search}` : ''}`
}

/** Erreur d'une réponse HTTP : le corps au format de l'API s'il est lisible, sinon une erreur générique. */
async function errorOf(path: string, response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null)
  if (isApiError(body)) return body
  return apiError(path, response.status, 'HTTP_ERROR', `Le serveur a répondu par une erreur (${response.status}).`)
}

/**
 * Envoie une requête à l'API et renvoie la réponse si elle a réussi.
 * Rejette toujours avec une ApiError : réponse en erreur, ou status 0 si le serveur est injoignable.
 * Un 401 sur une route authentifiée met fin à la session.
 */
export async function request(path: string, options: RequestOptions = {}): Promise<Response> {
  const { method = 'GET', query, json, form, authenticated = true } = options
  const headers = new Headers({ Accept: 'application/json' })
  if (json !== undefined) headers.set('Content-Type', 'application/json')
  if (authenticated && session.accessToken) headers.set('Authorization', `Bearer ${session.accessToken}`)

  let response: Response
  try {
    response = await fetch(url(path, query), {
      method,
      headers,
      body: form ?? (json !== undefined ? JSON.stringify(json) : undefined),
    })
  } catch {
    throw apiError(path, 0, 'NETWORK_ERROR', 'Le serveur est injoignable. Vérifiez votre connexion et réessayez.')
  }

  if (response.ok) return response
  const error = await errorOf(path, response)
  if (response.status === 401 && authenticated) session.expire()
  throw error
}

export async function requestJson<T>(path: string, options?: RequestOptions): Promise<T> {
  const response = await request(path, options)
  return (await response.json()) as T
}

export async function requestBlob(path: string, options?: RequestOptions): Promise<Blob> {
  const response = await request(path, options)
  return response.blob()
}
