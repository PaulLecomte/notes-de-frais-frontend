# 15 — Notes de frais

Les salariés déclarent leurs dépenses avec un justificatif (image ou PDF). Les dépenses sont regroupées en note mensuelle, soumise au manager qui accepte ou refuse chaque ligne ; l'admin rembourse les notes validées. Plafonds : repas 25 €, hôtel 120 € (au-delà, justification obligatoire) ; pas de dépense de plus de 3 mois.

Application React (TypeScript strict, Vite, React Router, Sass). Elle parle au **backend Spring Boot** (`backend/`) à travers un proxy `/api`. Une **API bouchonnée** (`src/mocks/`), qui respecte le même contrat, permet de la faire tourner sans backend : c'est elle qu'utilisent les tests E2E. Ses données de démonstration sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.15.

Ce dossier est le résultat d'un **refactoring** du front d'origine (tout le code dans les pages, appels bouchonnés) vers un design system, un vrai client de l'API et une gestion complète de la session : la [démarche](#démarche-de-refactoring), étape par étape, est décrite en fin de document, et se lit aussi dans l'historique git.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5115, backend attendu sur le port 8080
npm run dev:mock   # ou : sans backend, avec l'API bouchonnée
```

| Commande           | Effet                                                         |
| ------------------ | ------------------------------------------------------------- |
| `npm run dev`      | Serveur de développement sur le port 5115, branché au backend |
| `npm run dev:mock` | Idem avec l'API bouchonnée en mémoire (comptes de démo)       |
| `npm run build`    | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview`  | Sert le build de `dist/` sur le port 5115                     |

| Qualité et tests          | Effet                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `npm run check`           | ESLint, Prettier (vérification) et build : à passer avant chaque commit              |
| `npm run storybook`       | Storybook sur le port 6006 : composants, cas d'usage, documentation, contrôle a11y   |
| `npm test`                | Tous les tests : unitaires, stories, E2E                                             |
| `npm run test:unit`       | Tests unitaires (Vitest, Node) : client HTTP et session                              |
| `npm run test:stories`    | Chaque story exécutée comme un test dans Chromium (rendu, interactions, axe)         |
| `npm run test:e2e`        | Tests Playwright : parcours métier et captures (bouchon), session (client HTTP réel) |
| `npm run test:e2e:update` | Régénère les captures de référence, **seulement** pour un changement visuel voulu    |

`VISUAL_STRICT=1 npm run test:e2e` compare les captures au pixel près (tolérance nulle) : c'est le mode utilisé pendant tout le refactoring.

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

### Branchement au backend

Le backend (voir `backend/`, `docker compose up --build -d`) écoute sur le port 8080 et n'autorise en CORS que les ports 5101 à 5111. L'application, sur le port 5115, ne l'appelle donc jamais directement : elle appelle `/api` sur sa propre origine, et le serveur relaie.

| Où            | Proxy `/api`                              | Cible par défaut (surchargeable)                    |
| ------------- | ----------------------------------------- | --------------------------------------------------- |
| `npm run dev` | `server.proxy` de Vite (`vite.config.ts`) | `http://127.0.0.1:8080` (`API_PROXY_TARGET`)        |
| Image Docker  | nginx (`nginx.conf`, modèle de l'image)   | `http://host.docker.internal:8080` (`API_UPSTREAM`) |

L'implémentation de l'API est choisie au build par `VITE_API_MODE` : `http` (fichier `.env`) ou `mock` (fichier `.env.mock`, `vite --mode mock`). En mode `http`, le bouchon n'est pas inclus dans le bundle.

## Comptes de démonstration

Avec l'API bouchonnée (`npm run dev:mock`), rappelés sur la page de connexion (bouton « Utiliser »). Avec le vrai backend, seul l'administrateur défini dans `backend/.env` existe au départ.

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
| `/users`          | `UsersPage`          | ADMIN    | Comptes : recherche, création, modification (rôle, activation), suppression               |

## Endpoints utilisés

Le bouchon reproduit les mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

- `POST /api/auth/login` — jeton d'accès (15 min) et jeton de rafraîchissement (7 jours)
- `POST /api/auth/refresh` — nouvelle paire de jetons (client HTTP seulement : la session du bouchon n'expire pas)
- `GET /api/auth/me`
- `POST /api/expenses/items` — multipart : data + receipt (JPEG, PNG, PDF, 5 Mo max)
- `PUT /api/expenses/items/{id}` — multipart, justificatif facultatif
- `DELETE /api/expenses/items/{id}`
- `GET /api/expenses/items/{id}/receipt` — fichier du justificatif (auteur, manager ou ADMIN)
- `GET /api/expenses/reports/me`
- `GET /api/expenses/reports/{id}` — auteur, manager ou ADMIN
- `POST /api/expenses/reports/{id}/submit` — note non vide, en brouillon
- `GET /api/expenses/team/reports?status=` — manager (ADMIN : toutes)
- `POST /api/expenses/reports/{id}/review` — une décision par ligne, motif si refus
- `GET /api/expenses/admin/reimbursements` — ADMIN
- `POST /api/expenses/reports/{id}/reimburse` — ADMIN, note validée
- `GET /api/expenses/stats?year=` — hors lignes refusées (ADMIN : tout le monde)
- `GET /api/users?search=&page=&size=` — ADMIN, paginé, trié par nom
- `POST /api/users` — ADMIN ; 409 `EMAIL_ALREADY_USED`
- `PUT /api/users/{id}` — ADMIN ; 409 `LAST_ADMIN_REQUIRED` (il reste toujours un admin actif)
- `DELETE /api/users/{id}` — ADMIN ; supprime aussi les notes de frais du compte (cascade en base)

## Points techniques

- Envoi de fichiers en `multipart/form-data` : partie `data` (JSON) et fichier `receipt`.
- Le justificatif est servi par `GET /api/expenses/items/{id}/receipt`, qui exige le jeton : une balise `<img src>` ne peut pas l'afficher. Il est téléchargé (`fetch` authentifié) puis affiché par une URL locale `blob:`, libérée dès qu'elle ne sert plus (`useReceiptFile`).
- Jetons gardés en mémoire uniquement (jamais dans `localStorage`, lisible par tout script injecté) : un rechargement de page déconnecte.
- Renouvellement transparent du jeton d'accès (`src/api/http.ts`) : avant une requête s'il expire dans moins de 30 s, et après un 401, suivi d'un seul rejeu. Les requêtes simultanées partagent un même appel à `/api/auth/refresh`. Un renouvellement terminé après une déconnexion est ignoré.
- Si le renouvellement est refusé, la session expire : retour à la connexion avec le message « Votre session a expiré », puis, une fois reconnecté, à la page quittée. Serveur injoignable : la session est conservée et l'erreur affichée.
- Page Utilisateurs : l'admin ne peut ni supprimer son propre compte ni changer son rôle ou son statut (règle d'interface, plus stricte que l'API) : se retirer ses droits couperait sa session en plein travail.
- Les actions irréversibles (suppression d'une dépense, d'un compte) passent par une confirmation (`ConfirmDialog`) qui en annonce les conséquences.

## Organisation

```
src/
├── main.tsx            # point d'entrée
├── app/                # routes (App) et gabarit des pages connectées (AppShell)
├── pages/              # une page par route : assemble des composants, sans CSS
├── features/auth/      # session, garde de route, comptes de démonstration
├── features/expenses/  # règles, libellés et composants métier des notes de frais
├── features/users/     # libellés et composants métier de la gestion des comptes
├── ui/                 # design system : tokens, styles globaux, composants (+ stories)
├── api/                # contrat de l'API, types (DTO), client HTTP, session
├── mocks/api.ts        # API bouchonnée (même contrat)
└── mocks/data.ts       # données de démonstration
```

## Démarche de refactoring

### Point de départ

Le front d'origine fonctionnait, mais tout vivait dans les pages : styles globaux dans un seul fichier, composants recopiés d'une page à l'autre, appels bouchonnés directement dans les pages, aucune authentification réelle, aucun test. Contraintes : **ne pas toucher au backend**, garder la stack (React, React Router, Vite, Sass), **ne pas changer le visuel** existant.

### Principe : un filet de sécurité d'abord, puis de petits pas vérifiés

L'ordre a été choisi pour qu'à chaque instant l'application reste fonctionnelle et vérifiable. Aucun comportement n'est modifié avant qu'un test ne le décrive ; aucun écran n'est réécrit avant qu'une capture ne le fige. Chaque commit est vérifié **seul** (le reste mis de côté) : lint, format, build, tests unitaires et de stories, E2E avec comparaison visuelle au pixel près.

| Étape | Ce qui a été fait                                                                                                                          | Pourquoi à ce moment                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| 0     | État d'origine importé tel quel ; ESLint, Prettier, `.editorconfig` ; le commit de formatage est ignoré par `git blame`                    | Un outillage commun avant de toucher au code ; le formatage isolé ne pollue pas l'historique     |
| 1     | Tests E2E Playwright des parcours métier (rôles, règles de plafond, revue, remboursement) et 14 captures de référence de tous les écrans   | Le filet de sécurité : tout le reste du refactoring doit les laisser verts et identiques         |
| 2     | Tokens de design extraits des styles d'origine ; bibliothèque `src/ui` (composants autoporteurs) ; Storybook dont chaque story est un test | Les briques existent et sont testées avant d'être utilisées                                      |
| 3     | Pages réécrites une par une avec ces composants ; composants métier dans `src/features` ; suppression de la feuille de style globale       | Une page par commit : une régression se localise immédiatement ; pages sans CSS                  |
| 4     | Contrat de l'API (`src/api/contract.ts`) respecté par le bouchon et par le client HTTP ; proxy `/api` ; justificatifs téléchargés en blob  | Brancher le vrai backend sans changer les pages ; les E2E restent sur le bouchon, déterministe   |
| 5     | Renouvellement du jeton (anticipé et sur 401), expiration de session, tests unitaires et E2E du client HTTP réel                           | La sécurité de la session repose sur le client HTTP, désormais isolé et testable                 |
| 6     | Page Utilisateurs (CRUD admin) : contrat, bouchon, composants génériques puis métier, page, E2E                                            | Une fonctionnalité neuve construite dans l'ordre établi : API → `ui` → `features` → page → tests |
| 7     | Bonnes pratiques UX sans impact visuel : confirmation des suppressions, fin du « Chargement… » après une erreur ; ce document              | Les dettes restantes sont des choix visuels, tranchés explicitement (voir plus bas)              |

### Architecture et contrats

- **`src/ui`** ne connaît pas le métier : un composant reçoit des données prêtes à afficher. Contrats explicites : variantes fermées (`variant`, `tone`, `size`) plutôt qu'un `className` libre, valeurs typées (`SelectField<Category>`), composants contrôlés. Chaque composant est un dossier autoporteur : `.tsx`, `.module.scss`, `.stories.tsx`, `index.ts`.
- **`src/features`** **spécialise** ces composants pour le métier : `ClaimStatusBadge` et `UserRoleBadge` sont des `Badge` dont le libellé et la couleur découlent d'un statut ; `UsersTable` est un `DataTable` ; `UserForm` traduit les erreurs de l'API en erreurs de champ.
- **`src/pages`** ne fait qu'assembler : aucune classe CSS, aucun style. La mise en page passe par `Stack`, `Inline`, `Grid`, `Section`, `PageHeader`.
- **`src/api`** est le seul point d'accès aux données : un contrat, deux implémentations (`httpApi`, `mockApi`) choisies au build. Toutes les erreurs ont une forme unique (`ApiError`).

### Sécurité

- Jetons en mémoire uniquement (pas de `localStorage`) ; renouvellement à usage unique partagé entre requêtes simultanées ; un renouvellement tardif ne peut pas rouvrir une session fermée (compteur de génération, testé).
- Les justificatifs passent par l'endpoint authentifié, jamais par une URL publique.
- Le bouchon est retiré du bundle de production (`VITE_API_MODE` remplacé par une constante au build).
- Les tests du client HTTP réel tournent sur le build de production, face à un faux backend dont le proxy pointe vers un port fermé : aucune requête ne peut atteindre un vrai serveur par erreur.

### Choix et dettes assumées

La consigne impose de ne pas changer le visuel ; les écarts d'accessibilité ci-dessous, hérités du code d'origine, ont donc été **mesurés et conservés** volontairement. Les stories concernées sont marquées `a11y: { test: 'todo' }` : axe les signale dans Storybook sans faire échouer les tests, ce qui les garde visibles.

| Dette                                             | Mesure                                           | Correction possible                          |
| ------------------------------------------------- | ------------------------------------------------ | -------------------------------------------- |
| Vert « succès » (badges, alertes, ligne acceptée) | 4,48:1 (seuil WCAG AA : 4,5:1)                   | Assombrir le vert d'une nuance               |
| Carte d'une dépense refusée (opacité 0,75)        | Texte secondaire 3,4:1, motif 4,28:1             | Atténuer le fond plutôt que le texte         |
| Montants des tableaux alignés à gauche            | Comparaison des chiffres moins lisible           | `text-align: end` sur les colonnes `numeric` |
| En-tête sur mobile                                | Menu empilé en colonne, haut de page encombré    | Menu sur une ligne défilante                 |
| Filtre de statut de la page Validation            | Liste native sans libellé visible (`aria-label`) | Libellé visible                              |

Limite de l'API, non contournée : rien n'indique si l'utilisateur connecté est manager, donc l'entrée « Validation » est montrée à tous (la page affiche alors une liste vide). La deviner à partir d'une liste vide serait faux pour un manager dont l'équipe n'a que des brouillons.
