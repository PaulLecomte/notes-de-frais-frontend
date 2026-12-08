import type { UserDto } from '@/api'

// Comptes d'exemple des stories (mêmes personnes que les données de démonstration).
export const sampleUsers: UserDto[] = [
  { id: 'u-admin', email: 'admin@example.com', displayName: 'Admin Démo', role: 'ADMIN', enabled: true },
  { id: 'u-alice', email: 'alice@example.com', displayName: 'Alice Martin', role: 'USER', enabled: true },
  { id: 'u-bob', email: 'bob@example.com', displayName: 'Bob Durand', role: 'USER', enabled: false },
  { id: 'u-marc', email: 'marc@example.com', displayName: 'Marc Lefèvre', role: 'USER', enabled: true },
]

export const [admin, alice, bob] = sampleUsers
