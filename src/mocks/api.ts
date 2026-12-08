// Appels bouchonnés : chaque fonction reproduit un endpoint du backend (même route, mêmes DTO,
// mêmes règles métier, même format d'erreur). Aucun appel réseau : tout est en mémoire.
import { users, type MockUser } from './data'

import type { Api } from '@/api/contract'
import type {
  ApiError,
  Category,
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
  UserSummary,
} from '@/api/types'
import { CAPS } from '@/api/types'

// ---------- outillage du bouchon ----------

class Failure {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly message: string,
    readonly fields?: Record<string, string>,
  ) {}
}

function fail(status: number, code: string, message: string, fields?: Record<string, string>): never {
  throw new Failure(status, code, message, fields)
}

const notFound = (what: string): never => fail(404, 'NOT_FOUND', `${what} introuvable`)
const forbidden = (message: string): never => fail(403, 'FORBIDDEN', message)
const conflict = (code: string, message: string): never => fail(409, code, message)
const invalid = (field: string, message: string): never =>
  fail(400, 'VALIDATION_ERROR', 'Données invalides', { [field]: message })

/** Délai simulé (200 à 500 ms), copie profonde du résultat, conversion des erreurs au format de l'API. */
async function call<T>(path: string, fn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 300)))
  try {
    const result = fn()
    return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T)
  } catch (e) {
    if (e instanceof Failure) {
      const error: ApiError = {
        timestamp: new Date().toISOString(),
        status: e.status,
        code: e.code,
        message: e.message,
        path,
        ...(e.fields ? { fields: e.fields } : {}),
      }
      throw error
    }
    throw e
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function paginate<T>(all: T[], page = 0, size = 20): Page<T> {
  const safeSize = Math.max(1, Math.min(size, 100))
  const safePage = Math.max(0, page)
  return {
    content: all.slice(safePage * safeSize, safePage * safeSize + safeSize),
    page: safePage,
    size: safeSize,
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeSize),
  }
}

const nowIso = () => new Date().toISOString()
const todayIso = () => toIsoDate(new Date())

function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toIsoDate(d)
}

// ---------- session et utilisateurs ----------

let session: MockUser | null = null

function currentUser(): MockUser {
  if (!session) fail(401, 'UNAUTHORIZED', 'Authentification requise')
  return session as MockUser
}

function requireAdmin(): MockUser {
  const me = currentUser()
  if (me.role !== 'ADMIN') forbidden('Action réservée aux administrateurs')
  return me
}

const isAdmin = (u: MockUser) => u.role === 'ADMIN'

function nameOf(id: string): string {
  return users.find((u) => u.id === id)?.displayName ?? 'Utilisateur supprimé'
}

function summary(id: string): UserSummary {
  return { id, displayName: nameOf(id) }
}

function toUserDto(u: MockUser): UserDto {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role, enabled: u.enabled }
}

/** POST /api/auth/login */
function login(email: string, password: string): Promise<TokenResponse> {
  return call('/api/auth/login', () => {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) fail(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect')
    const u = user as MockUser
    if (!u.enabled) fail(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé')
    session = u
    return {
      accessToken: `mock-access-${u.id}`,
      refreshToken: `mock-refresh-${u.id}`,
      expiresIn: 900,
      user: toUserDto(u),
    }
  })
}

/** GET /api/auth/me */
function me(): Promise<UserDto> {
  return call('/api/auth/me', () => toUserDto(currentUser()))
}

function logout(): void {
  session = null
}

/** Uniquement pour la page Connexion : rappel des identifiants de démonstration. */
function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({ email: u.email, password: u.password, displayName: u.displayName, role: u.role, note: u.note }))
}

// Le bouchon n'expire jamais la session : il n'y a pas de jeton à vérifier
const onSessionExpired = () => () => undefined

const authApi = { login, me, logout, onSessionExpired, demoAccounts }

// Les déclarations ci-dessous peuvent ne pas toutes servir dans chaque application.
void notFound
void forbidden
void conflict
void invalid
void paginate
void nowIso
void todayIso
void addDays
void requireAdmin
void isAdmin
void nameOf
void summary
void uuid

// ======================================================================
// API de l'application
// ======================================================================
import { claims, reports, type ClaimRecord, type ItemRecord } from './data'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf']
const MAX_SIZE = 5 * 1024 * 1024
const round2 = (n: number) => Math.round(n * 100) / 100

// ---------- règles (identiques à ExpenseService) ----------

const managerOf = (userId: string) => reports.find((r) => r.employeeId === userId)?.managerId ?? null
const overCap = (i: Pick<ItemRecord, 'category' | 'amount'>) =>
  CAPS[i.category] !== null && i.amount > (CAPS[i.category] as number)
const total = (c: ClaimRecord) => round2(c.items.reduce((s, i) => s + i.amount, 0))
const reimbursable = (c: ClaimRecord) =>
  round2(c.items.filter((i) => i.accepted === true).reduce((s, i) => s + i.amount, 0))

function validate(req: ItemRequest) {
  const fields: Record<string, string> = {}
  if (!req.date) fields.date = 'est obligatoire'
  else if (req.date > todayIso()) fields.date = "doit être une date dans le passé ou aujourd'hui"
  if (!(req.amount >= 0.01 && req.amount <= 10000)) fields.amount = 'doit être compris entre 0,01 et 10 000'
  if (!req.description.trim()) fields.description = 'ne doit pas être vide'
  if (overCap(req) && !req.justification?.trim())
    fields.justification = `est obligatoire au-delà du plafond de ${CAPS[req.category]} €`
  if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
  const limit = new Date()
  limit.setMonth(limit.getMonth() - 3)
  if (req.date < toIsoDate(limit))
    conflict('EXPENSE_TOO_OLD', 'Une dépense de plus de 3 mois ne peut plus être déclarée')
}

function checkFile(file: File) {
  if (file.size > MAX_SIZE) fail(400, 'INVALID_FILE', 'Fichier trop volumineux (5 Mo maximum)')
  if (!ALLOWED_TYPES.includes(file.type)) fail(400, 'INVALID_FILE', 'Type de fichier non accepté : JPEG, PNG ou PDF')
}

function draftFor(userId: string, month: string): ClaimRecord {
  let c = claims.find((x) => x.userId === userId && x.month === month)
  if (!c) {
    c = {
      id: uuid(),
      userId,
      month,
      status: 'DRAFT',
      items: [],
      submittedAt: null,
      reviewedBy: null,
      reviewedAt: null,
      reimbursedAt: null,
    }
    claims.push(c)
  }
  if (c.status !== 'DRAFT')
    conflict('REPORT_LOCKED', `La note de ${month} est déjà soumise : elle n'est plus modifiable`)
  return c
}

function ownItem(itemId: string): { claim: ClaimRecord; item: ItemRecord } {
  const me = currentUser()
  const claim = claims.find((c) => c.items.some((i) => i.id === itemId)) ?? notFound('Dépense')
  const item = claim.items.find((i) => i.id === itemId) as ItemRecord
  if (claim.userId !== me.id) forbidden("Seul l'auteur modifie ses dépenses")
  if (claim.status !== 'DRAFT') conflict('REPORT_LOCKED', "Cette note est soumise : elle n'est plus modifiable")
  return { claim, item }
}

function canRead(c: ClaimRecord): boolean {
  const me = currentUser()
  return isAdmin(me) || c.userId === me.id || managerOf(c.userId) === me.id
}

function findClaim(id: string): ClaimRecord {
  const c = claims.find((x) => x.id === id) ?? notFound('Note de frais')
  if (!canRead(c)) notFound('Note de frais')
  return c
}

const summaryOf = (c: ClaimRecord): ClaimSummaryDto => ({
  id: c.id,
  userId: c.userId,
  userName: nameOf(c.userId),
  month: c.month,
  status: c.status,
  itemCount: c.items.length,
  total: total(c),
  reimbursable: reimbursable(c),
})

function toDto(c: ClaimRecord): ClaimDto {
  const me = currentUser()
  return {
    id: c.id,
    userId: c.userId,
    userName: nameOf(c.userId),
    month: c.month,
    status: c.status,
    // receiptUrl reste interne au bouchon : comme l'API réelle, le fichier se lit par receipt()
    items: [...c.items]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(({ receiptUrl: _receiptUrl, ...i }) => ({ ...i, overCap: overCap(i) })),
    total: total(c),
    reimbursable: reimbursable(c),
    submittedAt: c.submittedAt,
    reviewedByName: c.reviewedBy ? nameOf(c.reviewedBy) : null,
    reviewedAt: c.reviewedAt,
    reimbursedAt: c.reimbursedAt,
    editable: c.status === 'DRAFT' && c.userId === me.id,
  }
}

// ---------- endpoints ----------

/** POST /api/expenses/items — multipart : data + receipt (JPEG, PNG, PDF, 5 Mo max) */
function addItem(req: ItemRequest, receipt: File | null): Promise<ClaimDto> {
  return call('/api/expenses/items', () => {
    const me = currentUser()
    if (!receipt) fail(400, 'INVALID_FILE', 'Fichier manquant : receipt')
    checkFile(receipt as File)
    validate(req)
    const c = draftFor(me.id, req.date.slice(0, 7))
    const file = receipt as File
    c.items.push({
      id: uuid(),
      date: req.date,
      category: req.category,
      amount: round2(req.amount),
      description: req.description.trim(),
      justification: req.justification?.trim() || null,
      receiptName: file.name,
      receiptType: file.type,
      receiptUrl: URL.createObjectURL(file),
      accepted: null,
      rejectReason: null,
    })
    return toDto(c)
  })
}

/** PUT /api/expenses/items/{id} — multipart, justificatif facultatif */
function updateItem(id: string, req: ItemRequest, receipt: File | null): Promise<ClaimDto> {
  return call(`/api/expenses/items/${id}`, () => {
    const { claim, item } = ownItem(id)
    if (receipt) checkFile(receipt)
    validate(req)
    let target = claim
    if (req.date.slice(0, 7) !== claim.month) {
      target = draftFor(claim.userId, req.date.slice(0, 7))
      claim.items.splice(claim.items.indexOf(item), 1)
      target.items.push(item)
    }
    Object.assign(item, {
      date: req.date,
      category: req.category,
      amount: round2(req.amount),
      description: req.description.trim(),
      justification: req.justification?.trim() || null,
    })
    if (receipt) {
      if (item.receiptUrl.startsWith('blob:')) URL.revokeObjectURL(item.receiptUrl)
      Object.assign(item, {
        receiptName: receipt.name,
        receiptType: receipt.type,
        receiptUrl: URL.createObjectURL(receipt),
      })
    }
    return toDto(target)
  })
}

/** DELETE /api/expenses/items/{id} */
function deleteItem(id: string): Promise<ClaimDto> {
  return call(`/api/expenses/items/${id}`, () => {
    const { claim, item } = ownItem(id)
    if (item.receiptUrl.startsWith('blob:')) URL.revokeObjectURL(item.receiptUrl)
    claim.items.splice(claim.items.indexOf(item), 1)
    return toDto(claim)
  })
}

/** GET /api/expenses/items/{id}/receipt — auteur, manager ou ADMIN */
async function receipt(id: string): Promise<Blob> {
  const url = await call(`/api/expenses/items/${id}/receipt`, () => {
    const claim = claims.find((c) => c.items.some((i) => i.id === id))
    if (!claim || !canRead(claim)) notFound('Dépense')
    return (claim as ClaimRecord).items.find((i) => i.id === id)!.receiptUrl
  })
  return (await fetch(url)).blob()
}

/** GET /api/expenses/reports/me */
function myClaims(): Promise<ClaimSummaryDto[]> {
  return call('/api/expenses/reports/me', () => {
    const me = currentUser()
    return claims
      .filter((c) => c.userId === me.id)
      .sort((a, b) => b.month.localeCompare(a.month))
      .map(summaryOf)
  })
}

/** GET /api/expenses/reports/{id} — auteur, manager ou ADMIN */
function getClaim(id: string): Promise<ClaimDto> {
  return call(`/api/expenses/reports/${id}`, () => toDto(findClaim(id)))
}

/** POST /api/expenses/reports/{id}/submit — note non vide, en brouillon */
function submit(id: string): Promise<ClaimDto> {
  return call(`/api/expenses/reports/${id}/submit`, () => {
    const c = findClaim(id)
    if (c.userId !== currentUser().id) forbidden("Seul l'auteur soumet sa note")
    if (c.status !== 'DRAFT') conflict('REPORT_LOCKED', 'Cette note a déjà été soumise')
    if (c.items.length === 0) conflict('REPORT_EMPTY', 'Une note vide ne peut pas être soumise')
    Object.assign(c, { status: 'SUBMITTED', submittedAt: nowIso() })
    return toDto(c)
  })
}

/** GET /api/expenses/team/reports?status= — manager (ADMIN : toutes) */
function teamClaims(status?: ClaimStatus): Promise<ClaimSummaryDto[]> {
  return call('/api/expenses/team/reports', () => {
    const me = currentUser()
    return claims
      .filter((c) => c.userId !== me.id && (isAdmin(me) || managerOf(c.userId) === me.id))
      .filter((c) => (status ? c.status === status : c.status !== 'DRAFT'))
      .sort((a, b) => b.month.localeCompare(a.month))
      .map(summaryOf)
  })
}

/** POST /api/expenses/reports/{id}/review — une décision par ligne, motif si refus */
function review(id: string, decisions: ItemDecision[]): Promise<ClaimDto> {
  return call(`/api/expenses/reports/${id}/review`, () => {
    const me = currentUser()
    const c = findClaim(id)
    if (c.userId === me.id) forbidden('On ne valide pas sa propre note')
    if (!isAdmin(me) && managerOf(c.userId) !== me.id) forbidden('Seul le manager du salarié valide sa note')
    if (c.status !== 'SUBMITTED') conflict('INVALID_STATUS_TRANSITION', 'Seule une note soumise peut être revue')
    const fields: Record<string, string> = {}
    decisions.forEach((d, i) => {
      if (!d.accepted && !d.reason?.trim()) fields[`items[${i}].reason`] = 'est obligatoire pour une ligne refusée'
    })
    const ids = new Set(decisions.map((d) => d.itemId))
    if (ids.size !== c.items.length || c.items.some((i) => !ids.has(i.id)))
      fields.items = 'une décision est attendue pour chaque ligne de la note'
    if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
    for (const item of c.items) {
      const d = decisions.find((x) => x.itemId === item.id) as ItemDecision
      item.accepted = d.accepted
      item.rejectReason = d.accepted ? null : (d.reason ?? '').trim()
    }
    Object.assign(c, {
      status: c.items.some((i) => i.accepted) ? 'VALIDATED' : 'REJECTED',
      reviewedBy: me.id,
      reviewedAt: nowIso(),
    })
    return toDto(c)
  })
}

/** GET /api/expenses/admin/reimbursements — ADMIN */
function toReimburse(): Promise<ClaimSummaryDto[]> {
  return call('/api/expenses/admin/reimbursements', () => {
    requireAdmin()
    return claims
      .filter((c) => c.status === 'VALIDATED' || c.status === 'REIMBURSED')
      .sort((a, b) => b.month.localeCompare(a.month))
      .map(summaryOf)
  })
}

/** POST /api/expenses/reports/{id}/reimburse — ADMIN, note validée */
function reimburse(id: string): Promise<ClaimDto> {
  return call(`/api/expenses/reports/${id}/reimburse`, () => {
    requireAdmin()
    const c = findClaim(id)
    if (c.status !== 'VALIDATED') conflict('INVALID_STATUS_TRANSITION', 'Seule une note validée peut être remboursée')
    Object.assign(c, { status: 'REIMBURSED', reimbursedAt: nowIso() })
    return toDto(c)
  })
}

/** GET /api/expenses/stats?year= — hors lignes refusées (ADMIN : tout le monde) */
function stats(year: number): Promise<StatsDto> {
  return call('/api/expenses/stats', () => {
    const me = currentUser()
    const byCategory: Record<Category, number> = { MEAL: 0, HOTEL: 0, TRANSPORT: 0, OTHER: 0 }
    const byMonth: Record<string, number> = {}
    let sum = 0
    for (const c of claims.filter((x) => (isAdmin(me) || x.userId === me.id) && x.month.startsWith(`${year}-`))) {
      for (const i of c.items.filter((x) => x.accepted !== false)) {
        byCategory[i.category] = round2(byCategory[i.category] + i.amount)
        byMonth[c.month] = round2((byMonth[c.month] ?? 0) + i.amount)
        sum = round2(sum + i.amount)
      }
    }
    return { year, byCategory, byMonth, total: sum }
  })
}

// ---------- gestion des utilisateurs (identique à UserService) ----------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/
const normalizeEmail = (email: string) => email.trim().toLowerCase()
const isActiveAdmin = (u: MockUser) => isAdmin(u) && u.enabled

function findUser(id: string): MockUser {
  return users.find((u) => u.id === id) ?? notFound('Utilisateur')
}

/** Règle §4.4 : il doit rester au moins un ADMIN actif autre que `excludedId`. */
function ensureAnotherActiveAdmin(excludedId: string) {
  if (!users.some((u) => u.id !== excludedId && isActiveAdmin(u)))
    conflict('LAST_ADMIN_REQUIRED', "L'application doit conserver au moins un administrateur actif")
}

function ensureEmailFree(email: string, exceptId?: string) {
  if (users.some((u) => u.email === email && u.id !== exceptId))
    conflict('EMAIL_ALREADY_USED', 'Cet email est déjà utilisé')
}

/** Contraintes de CreateUserRequest / UpdateUserRequest (Bean Validation). */
function validateUser(req: { email: string; displayName: string; password?: string }) {
  const fields: Record<string, string> = {}
  if (!req.email.trim()) fields.email = 'ne doit pas être vide'
  else if (!EMAIL_PATTERN.test(req.email.trim()) || req.email.length > 255)
    fields.email = 'doit être une adresse électronique syntaxiquement correcte'
  if (req.password !== undefined && (req.password.length < 8 || req.password.length > 100))
    fields.password = 'la taille doit être comprise entre 8 et 100'
  if (!req.displayName.trim()) fields.displayName = 'ne doit pas être vide'
  else if (req.displayName.length > 100) fields.displayName = 'la taille doit être comprise entre 0 et 100'
  if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
}

/** GET /api/users */
function listUsers({ search, page, size }: UserQuery) {
  return call('/api/users', () => {
    requireAdmin()
    const term = search?.trim().toLowerCase()
    const found = users
      .filter((u) => !term || u.email.includes(term) || u.displayName.toLowerCase().includes(term))
      .sort((a, b) => a.displayName.localeCompare(b.displayName, 'fr'))
    return paginate(found.map(toUserDto), page, size)
  })
}

/** POST /api/users */
function createUser(req: CreateUserRequest) {
  return call('/api/users', () => {
    requireAdmin()
    validateUser(req)
    const email = normalizeEmail(req.email)
    ensureEmailFree(email)
    const user: MockUser = {
      id: uuid(),
      email,
      password: req.password,
      displayName: req.displayName.trim(),
      role: req.role,
      enabled: true,
    }
    users.push(user)
    return toUserDto(user)
  })
}

/** PUT /api/users/{id} */
function updateUser(id: string, req: UpdateUserRequest) {
  return call(`/api/users/${id}`, () => {
    requireAdmin()
    const user = findUser(id)
    validateUser(req)
    if (isActiveAdmin(user) && (req.role !== 'ADMIN' || !req.enabled)) ensureAnotherActiveAdmin(user.id)
    const email = normalizeEmail(req.email)
    ensureEmailFree(email, user.id)
    Object.assign(user, { email, displayName: req.displayName.trim(), role: req.role, enabled: req.enabled })
    return toUserDto(user)
  })
}

/** DELETE /api/users/{id} — comme la base (ON DELETE CASCADE) : ses notes et ses liens manager disparaissent. */
function removeUser(id: string) {
  return call(`/api/users/${id}`, () => {
    requireAdmin()
    const user = findUser(id)
    if (isActiveAdmin(user)) ensureAnotherActiveAdmin(user.id)
    users.splice(users.indexOf(user), 1)
    removeWhere(claims, (c) => c.userId === id)
    removeWhere(reports, (r) => r.employeeId === id || r.managerId === id)
    claims.filter((c) => c.reviewedBy === id).forEach((c) => (c.reviewedBy = null))
  })
}

function removeWhere<T>(list: T[], predicate: (item: T) => boolean) {
  for (let i = list.length - 1; i >= 0; i -= 1) if (predicate(list[i])) list.splice(i, 1)
}

/** API bouchonnée : même contrat que le client HTTP du vrai backend. */
export const mockApi = {
  auth: authApi,
  expenses: {
    addItem,
    updateItem,
    deleteItem,
    receipt,
    myClaims,
    getClaim,
    submit,
    teamClaims,
    review,
    toReimburse,
    reimburse,
    stats,
  },
  users: { list: listUsers, create: createUser, update: updateUser, remove: removeUser },
} satisfies Api
