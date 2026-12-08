// Fonctionnalité « utilisateurs » (ADMIN) : libellés des rôles et statuts, composants métier.
// Les composants métier spécialisent ceux de '@/ui' ; la page UsersPage les assemble.
export * from './components/UserForm'
export * from './components/UserRoleBadge'
export * from './components/UsersTable'
export * from './components/UserStatusBadge'
export { ACCOUNT_STATUS_LABELS, ROLE_LABELS, ROLES } from './labels'
