import clsx from 'clsx'
import { useId, type ReactNode } from 'react'
import { Radio } from './Radio'
import styles from './Radio.module.scss'

export interface RadioOption<V extends string = string> {
  value: V
  label: ReactNode
}

export interface RadioGroupProps<V extends string = string> {
  /** La question posée (« Décision pour Parking »). Obligatoire : c'est le nom du groupe pour les lecteurs d'écran. */
  legend: ReactNode
  /** Masque la légende à l'écran quand le contexte visuel suffit ; elle reste lue par les lecteurs d'écran. */
  hideLegend?: boolean
  options: ReadonlyArray<RadioOption<V>>
  /** Valeur choisie ; `undefined` tant qu'aucun choix n'est fait. */
  value: V | undefined
  onValueChange: (value: V) => void
  /** Nom HTML du groupe ; généré si absent. */
  name?: string
}

/** Choix unique parmi quelques options, affichées sur une ligne (<fieldset> + <legend>). */
export function RadioGroup<V extends string = string>({
  legend,
  hideLegend = false,
  options,
  value,
  onValueChange,
  name,
}: RadioGroupProps<V>) {
  const generatedName = useId()
  const groupName = name ?? generatedName
  return (
    <fieldset className={styles.group}>
      <legend className={clsx(hideLegend ? styles.legendHidden : styles.legend)}>{legend}</legend>
      {options.map((option) => (
        <Radio
          key={option.value}
          name={groupName}
          value={option.value}
          label={option.label}
          checked={value === option.value}
          onChange={() => onValueChange(option.value)}
        />
      ))}
    </fieldset>
  )
}
