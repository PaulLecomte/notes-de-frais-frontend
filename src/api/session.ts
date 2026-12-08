// Session de l'utilisateur côté client : les jetons JWT reçus à la connexion.
// Gardés en mémoire seulement (jamais dans localStorage, lisible par tout script injecté) :
// un rechargement de la page déconnecte l'utilisateur.

interface Tokens {
  accessToken: string
  refreshToken: string
}

let tokens: Tokens | null = null
const expiredListeners = new Set<() => void>()

export const session = {
  get accessToken(): string | null {
    return tokens?.accessToken ?? null
  },
  open(next: Tokens): void {
    tokens = { accessToken: next.accessToken, refreshToken: next.refreshToken }
  },
  close(): void {
    tokens = null
  },
  /** L'API a refusé le jeton : la session est perdue, l'application doit revenir à la connexion. */
  expire(): void {
    if (!tokens) return
    tokens = null
    expiredListeners.forEach((listener) => listener())
  },
  onExpired(listener: () => void): () => void {
    expiredListeners.add(listener)
    return () => expiredListeners.delete(listener)
  },
}
