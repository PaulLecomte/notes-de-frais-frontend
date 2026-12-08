import clsx from 'clsx'
import styles from './ProgressBar.module.scss'

export interface ProgressBarProps {
  value: number
  /** Valeur correspondant à une barre pleine (strictement positive). */
  max: number
  /** Nom accessible : ce que mesure la barre (« Repas », « Budget consommé »…). */
  label: string
  tone?: 'accent' | 'success' | 'danger'
  size?: 'md' | 'lg'
}

/** Barre horizontale proportionnelle à une valeur (élément <progress> natif). */
export function ProgressBar({ value, max, label, tone = 'accent', size = 'md' }: ProgressBarProps) {
  return (
    <progress
      className={clsx(styles.progress, tone !== 'accent' && styles[tone], size === 'lg' && styles.lg)}
      value={value}
      max={max}
      aria-label={label}
    />
  )
}
