import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { REFRESH_MARGIN_MS, request, requestJson } from './http'
import { session } from './session'

// Faux backend : remplace fetch et reproduit les règles d'authentification de l'API Spring
// (jeton d'accès valide → 200, sinon 401 ; POST /api/auth/refresh échange un jeton de rafraîchissement).

const ACCESS_TTL_S = 900

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function apiError(status: number, code: string, message: string) {
  return { timestamp: '2026-12-10T09:00:00Z', status, code, message, path: '' }
}

const unauthorized = () => json(401, apiError(401, 'UNAUTHORIZED', 'Authentification requise'))

function tokens(n: number) {
  return { accessToken: `access-${n}`, refreshToken: `refresh-${n}`, expiresIn: ACCESS_TTL_S }
}

interface Call {
  path: string
  authorization: string | null
  body: unknown
}

function fakeBackend() {
  const calls: Call[] = []
  const backend = {
    calls,
    /** Jetons d'accès que le backend accepte. */
    validAccess: new Set(['access-1']),
    next: 2,
    /** Réponse de POST /api/auth/refresh ; par défaut, une nouvelle paire si le jeton est le dernier émis. */
    refresh: (refreshToken: string): Response | Promise<Response> => {
      if (refreshToken !== `refresh-${backend.next - 1}`) {
        return json(401, apiError(401, 'INVALID_TOKEN', 'Jeton invalide ou expiré'))
      }
      const pair = tokens(backend.next++)
      backend.validAccess.add(pair.accessToken)
      return json(200, pair)
    },
    callsTo: (path: string) => calls.filter((call) => call.path === path),
  }
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(String(input), 'http://app.test').pathname
    const authorization = new Headers(init?.headers).get('Authorization')
    const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
    calls.push({ path, authorization, body })
    if (path === '/api/auth/refresh') return backend.refresh((body as { refreshToken: string }).refreshToken)
    if (path === '/api/auth/login')
      return json(401, apiError(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect'))
    const token = authorization?.replace('Bearer ', '') ?? ''
    return backend.validAccess.has(token) ? json(200, { path }) : unauthorized()
  })
  vi.stubGlobal('fetch', fetchMock)
  return backend
}

let backend: ReturnType<typeof fakeBackend>
const onExpired = vi.fn()
let unsubscribe: () => void

beforeEach(() => {
  backend = fakeBackend()
  session.open(tokens(1))
  unsubscribe = session.onExpired(onExpired)
})

afterEach(() => {
  unsubscribe()
  session.close()
  onExpired.mockReset()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('requête authentifiée', () => {
  it('envoie le jeton d’accès de la session', async () => {
    await expect(requestJson('/api/expenses/reports/me')).resolves.toEqual({ path: '/api/expenses/reports/me' })
    expect(backend.calls).toEqual([
      { path: '/api/expenses/reports/me', authorization: 'Bearer access-1', body: undefined },
    ])
  })

  it('n’envoie pas de jeton sur une route publique, et un 401 n’y met pas fin à la session', async () => {
    await expect(request('/api/auth/login', { method: 'POST', json: {}, authenticated: false })).rejects.toMatchObject({
      status: 401,
      code: 'BAD_CREDENTIALS',
    })
    expect(backend.calls).toHaveLength(1)
    expect(backend.calls[0].authorization).toBeNull()
    expect(session.accessToken).toBe('access-1')
    expect(onExpired).not.toHaveBeenCalled()
  })

  it('rejette avec une erreur réseau (status 0) si le serveur est injoignable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(request('/api/expenses/stats')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
    expect(session.accessToken).toBe('access-1')
  })
})

describe('jeton refusé (401)', () => {
  beforeEach(() => backend.validAccess.clear())

  it('renouvelle les jetons et rejoue la requête une fois', async () => {
    await expect(requestJson('/api/expenses/stats')).resolves.toEqual({ path: '/api/expenses/stats' })

    expect(backend.calls.map((call) => [call.path, call.authorization])).toEqual([
      ['/api/expenses/stats', 'Bearer access-1'],
      ['/api/auth/refresh', null],
      ['/api/expenses/stats', 'Bearer access-2'],
    ])
    expect(backend.callsTo('/api/auth/refresh')[0].body).toEqual({ refreshToken: 'refresh-1' })
    expect(session.accessToken).toBe('access-2')
    expect(session.refreshToken).toBe('refresh-2')
  })

  it('ne renouvelle qu’une fois pour des requêtes simultanées', async () => {
    const results = await Promise.all([
      requestJson('/api/expenses/reports/me'),
      requestJson('/api/expenses/stats'),
      requestJson('/api/expenses/team/reports'),
    ])

    expect(results).toHaveLength(3)
    expect(backend.callsTo('/api/auth/refresh')).toHaveLength(1)
    expect(session.accessToken).toBe('access-2')
  })

  it('met fin à la session si le renouvellement est refusé', async () => {
    backend.refresh = () => json(401, apiError(401, 'INVALID_TOKEN', 'Jeton invalide ou expiré'))

    await expect(request('/api/expenses/stats')).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' })
    expect(onExpired).toHaveBeenCalledOnce()
    expect(session.accessToken).toBeNull()
    expect(backend.callsTo('/api/expenses/stats')).toHaveLength(1)
  })

  it('met fin à la session si le jeton renouvelé est refusé à son tour', async () => {
    backend.refresh = () => json(200, tokens(2)) // nouveau jeton que le backend n'accepte pas non plus

    await expect(request('/api/expenses/stats')).rejects.toMatchObject({ status: 401 })
    expect(backend.callsTo('/api/expenses/stats')).toHaveLength(2)
    expect(backend.callsTo('/api/auth/refresh')).toHaveLength(1)
    expect(onExpired).toHaveBeenCalledOnce()
  })

  it('garde la session si le serveur de renouvellement est injoignable', async () => {
    backend.refresh = () => Promise.reject(new TypeError('Failed to fetch'))

    await expect(request('/api/expenses/stats')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
    expect(session.accessToken).toBe('access-1')
    expect(onExpired).not.toHaveBeenCalled()
  })

  it('garde la session si le renouvellement échoue côté serveur (5xx)', async () => {
    backend.refresh = () => json(503, apiError(503, 'UNAVAILABLE', 'Service indisponible'))

    await expect(request('/api/expenses/stats')).rejects.toMatchObject({ status: 503, code: 'UNAVAILABLE' })
    expect(session.accessToken).toBe('access-1')
    expect(onExpired).not.toHaveBeenCalled()
  })

  it('ignore un renouvellement qui aboutit après la déconnexion', async () => {
    let answer!: (response: Response) => void
    backend.refresh = () => new Promise<Response>((resolve) => (answer = resolve))

    const pending = request('/api/expenses/stats')
    await vi.waitFor(() => expect(backend.callsTo('/api/auth/refresh')).toHaveLength(1))
    session.close()
    answer(json(200, tokens(2)))

    await expect(pending).rejects.toMatchObject({ status: 401 })
    expect(session.accessToken).toBeNull()
    expect(onExpired).not.toHaveBeenCalled()
  })

  it('ne casse pas une nouvelle session ouverte pendant un renouvellement refusé', async () => {
    let answer!: (response: Response) => void
    backend.refresh = () => new Promise<Response>((resolve) => (answer = resolve))

    const pending = request('/api/expenses/stats')
    await vi.waitFor(() => expect(backend.callsTo('/api/auth/refresh')).toHaveLength(1))
    session.open(tokens(9)) // l'utilisateur s'est reconnecté entre-temps
    answer(json(401, apiError(401, 'INVALID_TOKEN', 'Jeton invalide ou expiré')))

    await expect(pending).rejects.toMatchObject({ status: 401 })
    expect(session.accessToken).toBe('access-9')
    expect(onExpired).not.toHaveBeenCalled()
  })
})

describe('jeton sur le point d’expirer', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    session.open(tokens(1)) // date d'expiration calculée avec l'horloge simulée
  })

  it('renouvelle avant la requête, sans attendre le refus', async () => {
    vi.advanceTimersByTime(ACCESS_TTL_S * 1000 - REFRESH_MARGIN_MS + 1)

    await requestJson('/api/expenses/stats')

    expect(backend.calls.map((call) => [call.path, call.authorization])).toEqual([
      ['/api/auth/refresh', null],
      ['/api/expenses/stats', 'Bearer access-2'],
    ])
  })

  it('ne renouvelle pas un jeton encore loin de son expiration', async () => {
    vi.advanceTimersByTime(ACCESS_TTL_S * 1000 - REFRESH_MARGIN_MS - 1000)

    await requestJson('/api/expenses/stats')

    expect(backend.callsTo('/api/auth/refresh')).toHaveLength(0)
  })

  it('tente la requête avec le jeton actuel si le renouvellement est injoignable', async () => {
    backend.refresh = () => Promise.reject(new TypeError('Failed to fetch'))
    vi.advanceTimersByTime(ACCESS_TTL_S * 1000 - REFRESH_MARGIN_MS + 1)

    await expect(requestJson('/api/expenses/stats')).resolves.toEqual({ path: '/api/expenses/stats' })
    expect(backend.callsTo('/api/expenses/stats')[0].authorization).toBe('Bearer access-1')
  })
})
