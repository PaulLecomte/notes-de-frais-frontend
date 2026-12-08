import { isApiError } from './errors'
import { session, type SessionTokens } from './session'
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
  /** Envoie le jeton d'accès et le renouvelle si besoin (par défaut). false pour les routes publiques (connexion). */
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

/** Un jeton d'accès qui expire dans moins de 30 s est renouvelé avant la requête plutôt qu'après un refus. */
export const REFRESH_MARGIN_MS = 30_000

const NETWORK_MESSAGE = 'Le serveur est injoignable. Vérifiez votre connexion et réessayez.'

async function send(path: string, options: RequestOptions, accessToken: string | null): Promise<Response> {
  const { method = 'GET', query, json, form } = options
  const headers = new Headers({ Accept: 'application/json' })
  if (json !== undefined) headers.set('Content-Type', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  try {
    return await fetch(url(path, query), {
      method,
      headers,
      body: form ?? (json !== undefined ? JSON.stringify(json) : undefined),
    })
  } catch {
    throw apiError(path, 0, 'NETWORK_ERROR', NETWORK_MESSAGE)
  }
}

let refreshing: Promise<boolean> | null = null

/**
 * Échange le jeton de rafraîchissement contre une nouvelle paire de jetons.
 * Un seul appel à la fois : les requêtes qui ont besoin d'un jeton neuf au même moment attendent le même.
 * Résout true si la session a été renouvelée, false si elle est perdue (refus : la session expire).
 * Rejette (session conservée) si le serveur est injoignable ou en erreur.
 */
export function refreshSession(): Promise<boolean> {
  refreshing ??= renewTokens().finally(() => {
    refreshing = null
  })
  return refreshing
}

async function renewTokens(): Promise<boolean> {
  const { refreshToken, generation } = session
  if (!refreshToken) return false
  const path = '/api/auth/refresh'
  const response = await send(path, { method: 'POST', json: { refreshToken } }, null)
  // Déconnexion (ou nouvelle connexion) pendant l'appel : sa réponse ne concerne plus la session courante.
  if (session.generation !== generation) return false
  if (response.ok) {
    session.renew((await response.json()) as SessionTokens)
    return true
  }
  // 401 : jeton de rafraîchissement expiré, invalide ou compte désactivé ; 400 : jeton refusé.
  if (response.status === 401 || response.status === 400) {
    session.expire()
    return false
  }
  throw await errorOf(path, response)
}

/**
 * Envoie une requête à l'API et renvoie la réponse si elle a réussi.
 * Rejette toujours avec une ApiError : réponse en erreur, ou status 0 si le serveur est injoignable.
 *
 * Sur une route authentifiée, le jeton d'accès (15 min côté backend) est renouvelé sans que l'utilisateur
 * le voie : avant la requête s'il est sur le point d'expirer, et après un 401 (horloge décalée, jeton révoqué…),
 * auquel cas la requête est rejouée une fois. Si le renouvellement est refusé, la session expire.
 */
export async function request(path: string, options: RequestOptions = {}): Promise<Response> {
  const authenticated = options.authenticated ?? true

  if (authenticated && session.expiresWithin(REFRESH_MARGIN_MS)) {
    // Échec réseau : le jeton actuel est peut-être encore valable, la requête tente sa chance avec.
    await refreshSession().catch(() => false)
  }

  const { generation } = session
  const sentWith = authenticated ? session.accessToken : null
  let response = await send(path, options, sentWith)

  if (response.status === 401 && sentWith) {
    // Une autre requête a peut-être déjà renouvelé le jeton pendant celle-ci : inutile de recommencer.
    const current = session.accessToken
    const renewed = (current !== null && current !== sentWith) || (await refreshSession())
    if (renewed) response = await send(path, options, session.accessToken)
  }

  if (response.ok) return response
  const error = await errorOf(path, response)
  // Seulement si la session est celle de la requête : une reconnexion entre-temps n'est pas concernée.
  if (response.status === 401 && authenticated && session.generation === generation) session.expire()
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
