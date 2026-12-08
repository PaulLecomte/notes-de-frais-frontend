// Formats d'affichage du domaine. Les dates de l'API sont des chaînes ISO sans fuseau
// (« 2026-12-10 », mois « 2026-12 ») : on les place à midi pour qu'aucun fuseau ne change le jour.

/** « 2026-12 » → « décembre 2026 » */
export function formatMonth(month: string): string {
  return new Date(`${month}-15T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}

/** « 2026-12 » → « décembre » */
export function formatMonthName(month: string): string {
  return new Date(`${month}-15T12:00:00`).toLocaleDateString('fr-FR', { month: 'long' })
}

/** « 2026-12-10 » → « 10/12/2026 » */
export function formatDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR')
}

/** Date du jour au format ISO (AAAA-MM-JJ), valeur par défaut et maximum des champs date. */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}
