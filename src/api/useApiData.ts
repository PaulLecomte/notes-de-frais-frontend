import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { toApiError } from './errors'
import type { ApiError } from './types'

export interface ApiData<T> {
  /** Données de la clé courante ; null pendant le premier chargement ou après une erreur. */
  data: T | null
  error: ApiError | null
  /** Relance la requête ; les données affichées restent en place jusqu'à la nouvelle réponse. */
  reload: () => void
}

interface Result<T> {
  key: string
  data: T | null
  error: ApiError | null
}

/**
 * Charge des données de l'API pour une clé (identifiant, filtre, année…) et les recharge quand elle change.
 * Le chargement en cours se déduit de la clé : pas d'état « loading » à remettre à zéro à la main.
 * Une réponse arrivée après un changement de clé ou un démontage est ignorée.
 */
export function useApiData<T>(key: string, load: () => Promise<T>): ApiData<T> {
  const [result, setResult] = useState<Result<T> | null>(null)
  const [version, setVersion] = useState(0)
  // Toujours la dernière fonction de chargement, sans relancer l'effet à chaque rendu
  const fetchData = useEffectEvent(load)

  useEffect(() => {
    let cancelled = false
    fetchData().then(
      (data) => {
        if (!cancelled) setResult({ key, data, error: null })
      },
      (error: unknown) => {
        if (!cancelled) setResult({ key, data: null, error: toApiError(error) })
      },
    )
    return () => {
      cancelled = true
    }
  }, [key, version])

  const reload = useCallback(() => setVersion((n) => n + 1), [])
  if (!result || result.key !== key) return { data: null, error: null, reload }
  return { data: result.data, error: result.error, reload }
}
