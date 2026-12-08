import type { DemoAccount } from '@/mocks/api'
import { Badge, Button, DataTable, Text, VisuallyHidden, type DataTableColumn } from '@/ui'
import styles from './DemoAccounts.module.scss'

export interface DemoAccountsProps {
  accounts: ReadonlyArray<DemoAccount>
  /** Choix d'un compte : l'appelant pré-remplit le formulaire de connexion. */
  onSelect: (account: DemoAccount) => void
}

/** Encart de la page de connexion : identifiants des comptes de démonstration, à utiliser en un clic. */
export function DemoAccounts({ accounts, onSelect }: DemoAccountsProps) {
  const columns: ReadonlyArray<DataTableColumn<DemoAccount>> = [
    {
      id: 'name',
      header: 'Nom',
      cell: (account) => (
        <>
          {account.displayName}
          {account.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
          {account.note && (
            <Text as="div" tone="muted" size="sm">
              {account.note}
            </Text>
          )}
        </>
      ),
    },
    { id: 'email', header: 'Email', cell: (account) => account.email },
    { id: 'password', header: 'Mot de passe', cell: (account) => <code>{account.password}</code> },
    {
      id: 'action',
      header: <VisuallyHidden>Action</VisuallyHidden>,
      cell: (account) => (
        <Button variant="ghost" size="sm" onClick={() => onSelect(account)}>
          Utiliser
        </Button>
      ),
    },
  ]

  return (
    <div className={styles.demo}>
      <h2 className={styles.title}>Comptes de démonstration</h2>
      <div className={styles.table}>
        <DataTable
          caption="Identifiants des comptes de démonstration"
          columns={columns}
          rows={accounts}
          getRowKey={(account) => account.email}
          density="compact"
        />
      </div>
      <Text as="p" tone="muted" size="sm">
        Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.
      </Text>
    </div>
  )
}
