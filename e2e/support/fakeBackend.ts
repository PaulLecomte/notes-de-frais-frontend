import type { Page, Route } from '@playwright/test'
import type { ApiError, ClaimSummaryDto, StatsDto, TokenResponse, UserDto } from '../../src/api/types'

/**
 * Faux backend pour les tests du client HTTP (projet Playwright « http-client »).
 * L'application tourne en mode http, comme en production ; page.route intercepte ses appels à /api
 * dans le navigateur et répond selon les règles d'authentification du backend Spring :
 * - jeton d'accès valide → 200 ; absent, expiré ou invalide → 401 UNAUTHORIZED ;
 * - POST /api/auth/refresh : jeton de rafraîchissement valide → nouvelle paire, sinon 401 INVALID_TOKEN.
 * On peut ainsi provoquer une expiration à la demande, sans attendre les 15 minutes du vrai backend.
 */

export const ACCESS_TTL_S = 900

const user: UserDto = {
  id: 'u-alice',
  email: 'alice@example.com',
  displayName: 'Alice Martin',
  role: 'USER',
  enabled: true,
}

const stats: StatsDto = {
  year: 2026,
  byCategory: { MEAL: 60, HOTEL: 0, TRANSPORT: 40, OTHER: 0 },
  byMonth: { '2026-12': 100 },
  total: 100,
}

const myClaims: ClaimSummaryDto[] = []

/** Réponses des routes authentifiées utilisées par les scénarios. */
const resources: Record<string, unknown> = {
  'GET /api/expenses/reports/me': myClaims,
  'GET /api/expenses/stats': stats,
}

export interface BackendCall {
  method: string
  path: string
  /** Jeton d'accès envoyé (sans le préfixe Bearer), ou null. */
  accessToken: string | null
  status: number
}

export class FakeBackend {
  readonly calls: BackendCall[] = []
  private issued = 0
  private readonly validAccess = new Set<string>()
  private readonly validRefresh = new Set<string>()

  static async start(page: Page): Promise<FakeBackend> {
    const backend = new FakeBackend()
    // Prédicat plutôt que le motif « **/api/** », qui attraperait aussi les modules servis par Vite (/src/api/…)
    await page.route(
      (url) => url.pathname.startsWith('/api/'),
      (route) => backend.handle(route),
    )
    return backend
  }

  /** Les jetons d'accès émis sont désormais refusés, comme une fois leurs 15 minutes écoulées. */
  expireAccessTokens(): void {
    this.validAccess.clear()
  }

  /** Plus aucun jeton accepté, comme après 7 jours ou la désactivation du compte. */
  revokeSession(): void {
    this.validAccess.clear()
    this.validRefresh.clear()
  }

  /** Appels reçus depuis le précédent appel à cette méthode : « méthode chemin jeton → statut ». */
  takeCalls(): string[] {
    return this.calls.splice(0).map((call) => `${call.method} ${call.path} ${call.accessToken ?? '-'} → ${call.status}`)
  }

  private tokens(): TokenResponse {
    this.issued += 1
    const pair = { accessToken: `access-${this.issued}`, refreshToken: `refresh-${this.issued}` }
    this.validAccess.add(pair.accessToken)
    this.validRefresh.add(pair.refreshToken)
    return { ...pair, expiresIn: ACCESS_TTL_S, user }
  }

  private async handle(route: Route): Promise<void> {
    const request = route.request()
    const method = request.method()
    const path = new URL(request.url()).pathname
    const accessToken = request.headers()['authorization']?.replace(/^Bearer /, '') ?? null
    const reply = (status: number, body: unknown) => {
      this.calls.push({ method, path, accessToken, status })
      return route.fulfill({ status, json: body })
    }
    const error = (status: number, code: string, message: string): ApiError => ({
      timestamp: new Date().toISOString(),
      status,
      code,
      message,
      path,
    })

    if (method === 'POST' && path === '/api/auth/login') return reply(200, this.tokens())

    if (method === 'POST' && path === '/api/auth/refresh') {
      const { refreshToken } = request.postDataJSON() as { refreshToken: string }
      if (!this.validRefresh.has(refreshToken)) {
        return reply(401, error(401, 'INVALID_TOKEN', 'Jeton invalide ou expiré'))
      }
      return reply(200, this.tokens())
    }

    if (!accessToken || !this.validAccess.has(accessToken)) {
      return reply(401, error(401, 'UNAUTHORIZED', 'Authentification requise'))
    }
    const key = `${method} ${path}`
    if (key in resources) return reply(200, resources[key])
    // Route non prévue par le scénario : échec visible plutôt qu'un appel au vrai backend
    return reply(501, error(501, 'NOT_FAKED', `${key} n'est pas simulée par le faux backend`))
  }
}
