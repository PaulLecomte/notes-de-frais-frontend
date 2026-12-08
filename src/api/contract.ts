import type {
  ClaimDto,
  ClaimStatus,
  ClaimSummaryDto,
  CreateUserRequest,
  DemoAccount,
  ItemDecision,
  ItemRequest,
  Page,
  StatsDto,
  TokenResponse,
  UpdateUserRequest,
  UserDto,
  UserQuery,
} from './types'

// Contrat de l'API vu par l'application. Deux implémentations le respectent :
// le client HTTP du vrai backend et le bouchon en mémoire (tests E2E, démonstration hors ligne).
// Toutes les méthodes rejettent leur promesse avec une ApiError.

export interface AuthApi {
  /** POST /api/auth/login — ouvre la session (les jetons sont gardés par la couche API). */
  login(email: string, password: string): Promise<TokenResponse>
  /** GET /api/auth/me */
  me(): Promise<UserDto>
  /** Ferme la session côté client : l'API est sans état, il n'y a rien à appeler. */
  logout(): void
  /** Prévient quand l'API refuse le jeton (session expirée) ; renvoie la fonction de désabonnement. */
  onSessionExpired(listener: () => void): () => void
  /** Comptes de démonstration à afficher sur la page de connexion ; absent avec le vrai backend. */
  demoAccounts?: () => DemoAccount[]
}

export interface ExpensesApi {
  /** POST /api/expenses/items — multipart : data + receipt (JPEG, PNG, PDF, 5 Mo max) */
  addItem(item: ItemRequest, receipt: File | null): Promise<ClaimDto>
  /** PUT /api/expenses/items/{id} — multipart, justificatif facultatif */
  updateItem(id: string, item: ItemRequest, receipt: File | null): Promise<ClaimDto>
  /** DELETE /api/expenses/items/{id} */
  deleteItem(id: string): Promise<ClaimDto>
  /** GET /api/expenses/items/{id}/receipt — le fichier du justificatif (auteur, manager ou ADMIN) */
  receipt(itemId: string): Promise<Blob>
  /** GET /api/expenses/reports/me */
  myClaims(): Promise<ClaimSummaryDto[]>
  /** GET /api/expenses/reports/{id} — auteur, manager ou ADMIN */
  getClaim(id: string): Promise<ClaimDto>
  /** POST /api/expenses/reports/{id}/submit */
  submit(id: string): Promise<ClaimDto>
  /** GET /api/expenses/team/reports?status= — manager (ADMIN : toutes) ; sans statut : tout sauf les brouillons */
  teamClaims(status?: ClaimStatus): Promise<ClaimSummaryDto[]>
  /** POST /api/expenses/reports/{id}/review — une décision par ligne */
  review(id: string, decisions: ItemDecision[]): Promise<ClaimDto>
  /** GET /api/expenses/admin/reimbursements — ADMIN */
  toReimburse(): Promise<ClaimSummaryDto[]>
  /** POST /api/expenses/reports/{id}/reimburse — ADMIN */
  reimburse(id: string): Promise<ClaimDto>
  /** GET /api/expenses/stats?year= */
  stats(year: number): Promise<StatsDto>
}

/** Gestion des comptes : ADMIN uniquement (403 sinon). */
export interface UsersApi {
  /** GET /api/users?search=&page=&size= — triés par nom affiché */
  list(query: UserQuery): Promise<Page<UserDto>>
  /** POST /api/users — 409 EMAIL_ALREADY_USED */
  create(user: CreateUserRequest): Promise<UserDto>
  /** PUT /api/users/{id} — 409 EMAIL_ALREADY_USED, LAST_ADMIN_REQUIRED */
  update(id: string, user: UpdateUserRequest): Promise<UserDto>
  /** DELETE /api/users/{id} — supprime aussi ses notes de frais ; 409 LAST_ADMIN_REQUIRED */
  remove(id: string): Promise<void>
}

export interface Api {
  auth: AuthApi
  expenses: ExpensesApi
  users: UsersApi
}
