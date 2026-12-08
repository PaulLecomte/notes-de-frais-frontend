// Point d'entrée unique de l'accès aux données : import { api } from '@/api'.
import { mockApi } from '@/mocks/api'
import type { Api } from './contract'

export const api: Api = mockApi

export type { Api, AuthApi, ExpensesApi } from './contract'
export { isApiError, toApiError } from './errors'
export * from './types'
