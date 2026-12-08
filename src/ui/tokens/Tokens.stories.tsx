import type { Meta, StoryObj } from '@storybook/react-vite'
import { DataTable } from '../components/DataTable'
import { Stack } from '../components/Stack'
import styles from './TokensDoc.module.scss'
import tokens from './tokenValues.module.scss'

/** Toutes les valeurs proviennent des partiels Sass via `:export` : rien n'est recopié ici. */
const entries = Object.entries(tokens as Record<string, string>)
const colors = entries.filter(([name]) => name.startsWith('color-')).map(([name, value]) => [name.slice(6), value])
const spaces = entries.filter(([name]) => /^space-\d$/.test(name))
const fontSizes = entries.filter(([name]) => name.startsWith('font-size-'))
const shapes = entries.filter(([name]) => /^(radius|shadow|z-|duration)/.test(name))

type Token = { name: string; value: string }
const toRows = (list: string[][]): Token[] => list.map(([name, value]) => ({ name, value }))

const meta = {
  title: 'Fondations/Design tokens',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Valeurs de base du design system, définies dans `src/ui/tokens/*.scss` et utilisées par tous les ' +
          'modules SCSS des composants (`@use "../../tokens" as *`). Elles reprennent à l’identique celles ' +
          'de la feuille de style d’origine : la consigne interdit de changer le visuel.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Colors: Story = {
  name: 'Couleurs',
  render: () => (
    <div className={styles.swatches}>
      {colors.map(([name, value]) => (
        <div key={name} className={styles.swatch}>
          {/* La couleur affichée est la donnée elle-même : seul style inline légitime */}
          <div className={styles.chip} style={{ background: value }} />
          <div className={styles.caption}>
            <div className={styles.name}>${name}</div>
            <div className={styles.value}>{value}</div>
          </div>
        </div>
      ))}
    </div>
  ),
}

export const Spacing: Story = {
  name: 'Espacements',
  render: () => (
    <Stack gap="sm">
      {spaces.map(([name, value]) => (
        <div key={name}>
          <code>${name}</code> {value}
          <div className={styles.spaceBar} style={{ width: value }} />
        </div>
      ))}
    </Stack>
  ),
}

export const Typography: Story = {
  name: 'Typographie',
  render: () => (
    <DataTable<Token>
      caption="Échelle typographique"
      framed
      rows={toRows(fontSizes)}
      getRowKey={(row) => row.name}
      columns={[
        { id: 'name', header: 'Token', cell: (row) => <code>${row.name}</code> },
        { id: 'value', header: 'Valeur', cell: (row) => row.value },
        { id: 'sample', header: 'Exemple', cell: (row) => <span style={{ fontSize: row.value }}>Note de frais</span> },
      ]}
    />
  ),
}

export const Shape: Story = {
  name: 'Formes et mouvement',
  render: () => (
    <DataTable<Token>
      caption="Arrondis, ombres, profondeur et durées"
      framed
      rows={toRows(shapes)}
      getRowKey={(row) => row.name}
      columns={[
        { id: 'name', header: 'Token', cell: (row) => <code>${row.name}</code> },
        { id: 'value', header: 'Valeur', cell: (row) => row.value },
      ]}
    />
  ),
}
