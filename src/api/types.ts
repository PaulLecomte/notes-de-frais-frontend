// Types de l'API Spring Boot (DTO), tels que décrits par sa documentation OpenAPI.
// Ils sont partagés par le client HTTP, le bouchon et l'application.
// Les montants (BigDecimal) arrivent en nombres JSON, les dates en chaînes ISO 8601, les identifiants en UUID.

// ---------- communs ----------

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}

/** POST /api/users — le compte est créé actif. */
export interface CreateUserRequest {
  /** Unique ; stocké en minuscules. */
  email: string
  /** Mot de passe initial, 8 à 100 caractères. */
  password: string
  displayName: string
  role: Role
}

/** PUT /api/users/{id} — il doit toujours rester au moins un ADMIN actif. */
export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

/** Paramètres de GET /api/users : recherche sur l'e-mail ou le nom, pagination (page à partir de 0). */
export interface UserQuery {
  search?: string
  page?: number
  size?: number
}

/** Vue publique minimale d'un utilisateur. */
export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  /** Durée de validité du jeton d'accès, en secondes. */
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (§4.5). */
export interface ApiError {
  timestamp: string
  /** Code HTTP ; 0 si le serveur n'a pas répondu. */
  status: number
  /** Code stable, à utiliser pour décider (le message peut changer). */
  code: string
  /** Message lisible, en français. */
  message: string
  path: string
  /** Erreurs de validation (400 VALIDATION_ERROR) : champ → message. */
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

/** Compte de démonstration (API bouchonnée uniquement). */
export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

// ---------- notes de frais (§5.15) ----------

export type Category = 'MEAL' | 'HOTEL' | 'TRANSPORT' | 'OTHER'
export type ClaimStatus = 'DRAFT' | 'SUBMITTED' | 'VALIDATED' | 'REJECTED' | 'REIMBURSED'

/** Plafonds publiés par l'API (en euros) ; null : catégorie non plafonnée. */
export const CAPS: Record<Category, number | null> = { MEAL: 25, HOTEL: 120, TRANSPORT: null, OTHER: null }

/** Partie `data` (JSON) du formulaire multipart d'une dépense. */
export interface ItemRequest {
  date: string
  category: Category
  amount: number
  description: string
  justification?: string
}

export interface ItemDto {
  id: string
  date: string
  category: Category
  amount: number
  description: string
  justification: string | null
  overCap: boolean
  receiptName: string
  receiptType: string
  /** null tant que le manager n'a pas revu la ligne. */
  accepted: boolean | null
  rejectReason: string | null
}

export interface ClaimDto {
  id: string
  userId: string
  userName: string
  /** Mois de la note, AAAA-MM. */
  month: string
  status: ClaimStatus
  items: ItemDto[]
  total: number
  reimbursable: number
  submittedAt: string | null
  reviewedByName: string | null
  reviewedAt: string | null
  reimbursedAt: string | null
  /** L'utilisateur connecté peut modifier la note (auteur, brouillon). */
  editable: boolean
}

export interface ClaimSummaryDto {
  id: string
  userId: string
  userName: string
  month: string
  status: ClaimStatus
  itemCount: number
  total: number
  reimbursable: number
}

/** Décision du manager sur une ligne ; motif obligatoire si elle est refusée. */
export interface ItemDecision {
  itemId: string
  accepted: boolean
  reason?: string
}

export interface StatsDto {
  year: number
  byCategory: Record<Category, number>
  byMonth: Record<string, number>
  total: number
}
