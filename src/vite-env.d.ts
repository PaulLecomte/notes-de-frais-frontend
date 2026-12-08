/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** `http` : vrai backend, à travers le proxy /api. `mock` : API bouchonnée en mémoire (tests E2E, démo). */
  readonly VITE_API_MODE: 'http' | 'mock'
  /** Préfixe des URL de l'API ; vide par défaut (même origine que l'application). */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
