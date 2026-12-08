import styles from './Loader.module.scss'

export interface LoaderProps {
  /** Texte affiché et annoncé aux lecteurs d'écran. */
  label?: string
}

/** Indicateur de chargement d'une zone de la page. */
export function Loader({ label = 'Chargement…' }: LoaderProps) {
  return (
    <div role="status" className={styles.loader}>
      {label}
    </div>
  )
}
