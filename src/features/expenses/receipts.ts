import { createContext, useContext, useEffect, useState } from 'react'
import { api, type ItemDto } from '@/api'

/** Lit le fichier du justificatif d'une dépense. */
export type ReceiptLoader = (itemId: string) => Promise<Blob>

/**
 * Source des justificatifs : l'API par défaut. Les stories la remplacent par des fichiers d'exemple.
 * Le justificatif n'est pas une URL publique : l'endpoint exige le jeton de l'utilisateur, une balise
 * <img src> ne peut donc pas le charger directement. On le télécharge (fetch authentifié) puis on
 * l'affiche par une URL locale (blob:).
 */
export const ReceiptLoaderContext = createContext<ReceiptLoader>((itemId) => api.expenses.receipt(itemId))

export interface ReceiptFile {
  /** URL locale du fichier, ou null tant qu'il n'est pas chargé. */
  url: string | null
  failed: boolean
}

interface Loaded {
  key: string
  url: string | null
  failed: boolean
}

/**
 * Charge le justificatif d'une dépense et en donne une URL locale, libérée dès qu'elle ne sert plus.
 * Passer null pour ne rien charger (fenêtre fermée, PDF sans vignette).
 * Le fichier est rechargé si le justificatif de la dépense change (nom ou type).
 */
export function useReceiptFile(item: ItemDto | null): ReceiptFile {
  const loadReceipt = useContext(ReceiptLoaderContext)
  const key = item ? `${item.id}|${item.receiptName}|${item.receiptType}` : null
  const itemId = item?.id ?? null
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    if (!key || !itemId) return
    let cancelled = false
    let url: string | null = null
    loadReceipt(itemId).then(
      (blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setLoaded({ key, url, failed: false })
      },
      () => {
        if (!cancelled) setLoaded({ key, url: null, failed: true })
      },
    )
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [key, itemId, loadReceipt])

  // Un résultat chargé pour une autre dépense ne vaut rien : on attend le bon
  if (!loaded || loaded.key !== key) return { url: null, failed: false }
  return { url: loaded.url, failed: loaded.failed }
}
