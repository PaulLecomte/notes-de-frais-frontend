# 15 — Notes de frais

Les salariés déclarent leurs dépenses avec un justificatif (image ou PDF). Les dépenses sont regroupées en note mensuelle, soumise au manager qui accepte ou refuse chaque ligne ; l'admin rembourse les notes validées. Plafonds : repas 25 €, hôtel 120 € (au-delà, justification obligatoire) ; pas de dépense de plus de 3 mois.

Application React (TypeScript strict, Vite, React Router, Sass). Les appels à l'API sont **bouchonnés** dans `src/mocks/api.ts` : l'application fonctionne seule, sans backend. Les données de démonstration (`src/mocks/data.ts`) sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.15.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5115
```

| Commande          | Effet                                                         |
| ----------------- | ------------------------------------------------------------- |
| `npm run dev`     | Serveur de développement sur le port 5115                     |
| `npm run build`   | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5115                     |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Rappelés sur la page de connexion (bouton « Utiliser »).

| E-mail            | Mot de passe | Rôle                             |
| ----------------- | ------------ | -------------------------------- |
| admin@example.com | admin123     | ADMIN — comptabilité : rembourse |
| marc@example.com  | marc123      | USER — manager d'Alice et Bob    |
| alice@example.com | alice123     | USER — note du mois en brouillon |
| bob@example.com   | bob123       | USER — note soumise à valider    |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route             | Page                 | Accès    | Description                                                                               |
| ----------------- | -------------------- | -------- | ----------------------------------------------------------------------------------------- |
| `/login`          | `LoginPage`          | Public   | Connexion                                                                                 |
| `/`               | `MyClaimsPage`       | Connecté | Mes notes mensuelles et ajout d'une dépense                                               |
| `/claims/:id`     | `ClaimDetailPage`    | Connecté | Détail d'une note : dépenses, justificatifs, soumission ; revue ligne par ligne (manager) |
| `/review`         | `ReviewListPage`     | Connecté | Notes de mes salariés à valider                                                           |
| `/stats`          | `StatsPage`          | Connecté | Montants par catégorie et par mois                                                        |
| `/reimbursements` | `ReimbursementsPage` | ADMIN    | Notes validées à rembourser                                                               |

## Endpoints bouchonnés

Mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/expenses/items` — multipart : data + receipt (JPEG, PNG, PDF, 5 Mo max)
- `PUT /api/expenses/items/{id}` — multipart, justificatif facultatif
- `DELETE /api/expenses/items/{id}`
- `GET /api/expenses/reports/me`
- `GET /api/expenses/reports/{id}` — auteur, manager ou ADMIN
- `POST /api/expenses/reports/{id}/submit` — note non vide, en brouillon
- `GET /api/expenses/team/reports?status=` — manager (ADMIN : toutes)
- `POST /api/expenses/reports/{id}/review` — une décision par ligne, motif si refus
- `GET /api/expenses/admin/reimbursements` — ADMIN
- `POST /api/expenses/reports/{id}/reimburse` — ADMIN, note validée
- `GET /api/expenses/stats?year=` — hors lignes refusées (ADMIN : tout le monde)

## Points techniques

Envoi de fichiers en `multipart/form-data` côté API ; dans le bouchon, le justificatif reste en mémoire et s'affiche grâce à `URL.createObjectURL` (libéré quand il n'est plus utilisé).

## Organisation

```
src/
├── main.tsx            # point d'entrée
├── app/                # routes (App) et gabarit des pages connectées (AppShell)
├── pages/              # une page par route : assemble des composants, sans CSS
├── features/auth/      # session, garde de route, comptes de démonstration
├── features/expenses/  # règles, libellés et composants métier des notes de frais
├── ui/                 # design system : tokens, styles globaux, composants (+ stories)
├── mocks/api.ts        # API bouchonnée (mockApi)
└── mocks/data.ts       # données de démonstration
```
