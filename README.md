# 15 — Notes de frais

Les salariés déclarent leurs dépenses avec un justificatif (image ou PDF). Les dépenses sont regroupées en note mensuelle, soumise au manager qui accepte ou refuse chaque ligne ; l'admin rembourse les notes validées. Plafonds : repas 25 €, hôtel 120 € (au-delà, justification obligatoire) ; pas de dépense de plus de 3 mois.

Application React (TypeScript strict, Vite, React Router, Sass). Elle parle au **backend Spring Boot** (`backend/`) à travers un proxy `/api`. Une **API bouchonnée** (`src/mocks/`), qui respecte le même contrat, permet de la faire tourner sans backend : c'est elle qu'utilisent les tests E2E. Ses données de démonstration sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.15.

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
- Page Utilisateurs : l'admin ne peut ni supprimer son propre compte ni changer son rôle ou son statut (règle d'interface, plus stricte que l'API) : se retirer ses droits couperait sa session en plein travail.
- Si le renouvellement est refusé, la session expire : retour à la connexion avec le message « Votre session a expiré », puis, une fois reconnecté, à la page quittée. Serveur injoignable : la session est conservée et l'erreur affichée.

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
