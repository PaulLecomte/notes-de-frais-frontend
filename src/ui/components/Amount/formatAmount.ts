const formatters = new Map<string, Intl.NumberFormat>()

/**
 * Montant formaté en français : 1 234,50 €.
 * L'espace avant le symbole est insécable (U+202F) : le montant ne se coupe jamais en fin de ligne.
 */
export function formatAmount(value: number, currency = 'EUR'): string {
  let formatter = formatters.get(currency)
  if (!formatter) {
    formatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency })
    formatters.set(currency, formatter)
  }
  return formatter.format(value)
}
