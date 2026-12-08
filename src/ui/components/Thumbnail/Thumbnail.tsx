import styles from './Thumbnail.module.scss'

export interface ThumbnailProps {
  /** Image à afficher en vignette ; sans image, `fallback` est affiché à la place (ex. « PDF »). */
  src?: string
  fallback?: string
  /** Action déclenchée, décrite pour les lecteurs d'écran (« Voir le justificatif ticket.png »). */
  label: string
  onClick: () => void
  /** Image en cours de chargement : annoncé aux technologies d'assistance (aria-busy), sans changement visuel. */
  loading?: boolean
}

/** Vignette cliquable qui ouvre un aperçu en grand (justificatif, photo). */
export function Thumbnail({ src, fallback, label, onClick, loading = false }: ThumbnailProps) {
  return (
    <button
      type="button"
      className={styles.thumbnail}
      onClick={onClick}
      aria-label={label}
      aria-busy={loading || undefined}
    >
      {src ? <img className={styles.image} src={src} alt="" /> : <span>{fallback}</span>}
    </button>
  )
}
