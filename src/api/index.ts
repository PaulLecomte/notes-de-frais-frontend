// Point d'entrée unique de l'accès aux données : import { api } from '@/api'.
import { mockApi } from '@/mocks/api'
import type { Api } from './contract'
import { httpApi } from './httpApi'

/**
 * Implémentation choisie à la construction (variable VITE_API_MODE, fichiers .env) :
 * `http` pour le vrai backend, `mock` pour l'API en mémoire des tests E2E et de la démonstration.
 * La valeur est remplacée par une constante au build : l'implémentation inutile en est retirée.
 */
export const api: Api = import.meta.env.VITE_API_MODE === 'mock' ? mockApi : httpApi

export type { Api, AuthApi, ExpensesApi, UsersApi } from './contract'
export { isApiError, toApiError } from './errors'
export { useApiData, type ApiData } from './useApiData'
export * from './types'
