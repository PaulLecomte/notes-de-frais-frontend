// Session de l'utilisateur côté client : les jetons JWT reçus à la connexion.
// Gardés en mémoire seulement (jamais dans localStorage, lisible par tout script injecté) :
// un rechargement de la page déconnecte l'utilisateur.

/** Ce que renvoient la connexion et le renouvellement (POST /api/auth/login et /api/auth/refresh). */
export interface SessionTokens {
  accessToken: string
  refreshToken: string
  /** Durée de vie du jeton d'accès, en secondes. */
  expiresIn: number
}

interface State {
  accessToken: string
  refreshToken: string
  /** Instant (ms depuis l'epoch, horloge du navigateur) où le jeton d'accès expire. */
  expiresAt: number
}

let state: State | null = null
/**
 * Change à chaque ouverture ou fermeture de session. Un renouvellement lancé avant une déconnexion
 * (ou une nouvelle connexion) le compare à sa valeur de départ pour ne pas rouvrir ni casser la session suivante.
 */
let generation = 0
const expiredListeners = new Set<() => void>()

function stateOf(tokens: SessionTokens): State {
  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresAt: Date.now() + tokens.expiresIn * 1000,
  }
}

export const session = {
  get accessToken(): string | null {
    return state?.accessToken ?? null
  },
  get refreshToken(): string | null {
    return state?.refreshToken ?? null
  },
  get generation(): number {
    return generation
  },
  /** Le jeton d'accès expire dans moins de `ms` millisecondes (ou a déjà expiré). Faux sans session. */
  expiresWithin(ms: number): boolean {
    return state !== null && state.expiresAt - Date.now() < ms
  },
  /** Connexion : nouvelle session. */
  open(tokens: SessionTokens): void {
    generation += 1
    state = stateOf(tokens)
  },
  /** Renouvellement : nouveaux jetons pour la même session. */
  renew(tokens: SessionTokens): void {
    state = stateOf(tokens)
  },
  /** Déconnexion volontaire. */
  close(): void {
    generation += 1
    state = null
  },
  /** L'API a refusé les jetons : la session est perdue, l'application doit revenir à la connexion. */
  expire(): void {
    if (!state) return
    generation += 1
    state = null
    expiredListeners.forEach((listener) => listener())
  },
  onExpired(listener: () => void): () => void {
    expiredListeners.add(listener)
    return () => expiredListeners.delete(listener)
  },
}
