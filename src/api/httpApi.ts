import type { Api } from './contract'
import { request, requestBlob, requestJson } from './http'
import { session } from './session'
import type {
  ClaimDto,
  ClaimSummaryDto,
  ItemDecision,
  ItemRequest,
  Page,
  StatsDto,
  TokenResponse,
  UserDto,
} from './types'

/** Formulaire multipart d'une dépense : partie `data` en JSON, fichier `receipt` facultatif. */
function itemForm(item: ItemRequest, receipt: File | null): FormData {
  const form = new FormData()
  form.append('data', new Blob([JSON.stringify(item)], { type: 'application/json' }))
  if (receipt) form.append('receipt', receipt)
  return form
}

const id = encodeURIComponent

/** Client du vrai backend (Spring Boot), à travers le proxy /api. */
export const httpApi = {
  auth: {
    async login(email, password) {
      const tokens = await requestJson<TokenResponse>('/api/auth/login', {
        method: 'POST',
        json: { email, password },
        authenticated: false,
      })
      session.open(tokens)
      return tokens
    },
    me: () => requestJson<UserDto>('/api/auth/me'),
    logout: () => session.close(),
    onSessionExpired: (listener) => session.onExpired(listener),
  },
  expenses: {
    addItem: (item, receipt) =>
      requestJson<ClaimDto>('/api/expenses/items', { method: 'POST', form: itemForm(item, receipt) }),
    updateItem: (itemId, item, receipt) =>
      requestJson<ClaimDto>(`/api/expenses/items/${id(itemId)}`, { method: 'PUT', form: itemForm(item, receipt) }),
    deleteItem: (itemId) => requestJson<ClaimDto>(`/api/expenses/items/${id(itemId)}`, { method: 'DELETE' }),
    receipt: (itemId) => requestBlob(`/api/expenses/items/${id(itemId)}/receipt`),
    myClaims: () => requestJson<ClaimSummaryDto[]>('/api/expenses/reports/me'),
    getClaim: (claimId) => requestJson<ClaimDto>(`/api/expenses/reports/${id(claimId)}`),
    submit: (claimId) => requestJson<ClaimDto>(`/api/expenses/reports/${id(claimId)}/submit`, { method: 'POST' }),
    teamClaims: (status) => requestJson<ClaimSummaryDto[]>('/api/expenses/team/reports', { query: { status } }),
    review: (claimId, decisions: ItemDecision[]) =>
      requestJson<ClaimDto>(`/api/expenses/reports/${id(claimId)}/review`, {
        method: 'POST',
        json: { items: decisions },
      }),
    toReimburse: () => requestJson<ClaimSummaryDto[]>('/api/expenses/admin/reimbursements'),
    reimburse: (claimId) => requestJson<ClaimDto>(`/api/expenses/reports/${id(claimId)}/reimburse`, { method: 'POST' }),
    stats: (year) => requestJson<StatsDto>('/api/expenses/stats', { query: { year } }),
  },
  users: {
    list: ({ search, page, size }) =>
      requestJson<Page<UserDto>>('/api/users', { query: { search: search?.trim() || undefined, page, size } }),
    create: (user) => requestJson<UserDto>('/api/users', { method: 'POST', json: user }),
    update: (userId, user) => requestJson<UserDto>(`/api/users/${id(userId)}`, { method: 'PUT', json: user }),
    // 204 sans corps
    async remove(userId) {
      await request(`/api/users/${id(userId)}`, { method: 'DELETE' })
    },
  },
} satisfies Api
