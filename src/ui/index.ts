// Bibliothèque de composants UI (design system) de l'application.
// Règles :
// - les pages n'importent que depuis '@/ui' (jamais un fichier interne d'un composant) ;
// - un composant = un dossier autoporteur : <Nom>.tsx, <Nom>.module.scss, <Nom>.stories.tsx, index.ts ;
// - les composants ne connaissent pas le métier (notes de frais) : ils reçoivent des données déjà prêtes.

// Actions
export * from './components/Button'

// Mise en page
export * from './components/AppLayout'
export * from './components/AuthLayout'
export * from './components/Card'
export * from './components/Grid'
export * from './components/Inline'
export * from './components/PageHeader'
export * from './components/Section'
export * from './components/Stack'

// Navigation
export * from './components/BackLink'
export * from './components/Pagination'

// Formulaires
export * from './components/Field'
export * from './components/FormGrid'
export * from './components/Radio'
export * from './components/SearchForm'

// Données
export * from './components/Amount'
export * from './components/Badge'
export * from './components/DataTable'
export * from './components/Kpi'
export * from './components/MeterRow'
export * from './components/ProgressBar'
export * from './components/Thumbnail'

// Retours et états
export * from './components/Alert'
export * from './components/ConfirmDialog'
export * from './components/EmptyState'
export * from './components/Loader'
export * from './components/Modal'

// Typographie et accessibilité
export * from './components/Text'
export * from './components/VisuallyHidden'
