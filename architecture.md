# Architecture — XAutoPost

## 1️⃣ Vue d'ensemble

**XAutoPost** est un outil éducatif d'automatisation Twitter permettant de créer, programmer et simuler la publication de tweets via l'API officielle X, pour un seul compte.

### Stack technique

| Couche       | Technologie                              |
|--------------|------------------------------------------|
| Framework    | React 18 + TypeScript                    |
| Bundler      | Vite 5                                   |
| Styles       | Tailwind CSS 3 + design tokens HSL       |
| Composants   | shadcn/ui (Radix UI primitives)          |
| Graphiques   | Recharts                                 |
| Routing      | React Router DOM v6                      |
| State        | React hooks + localStorage               |
| Fonts        | Space Grotesk (Google Fonts)             |
| Icônes       | Lucide React                             |

### Principe architectural

```
UI (Pages/Components)
        ↓
Hooks métier (usePosts, useLogs, useAnalytics, useSettings)
        ↓
localStorage (persistance clé-valeur JSON)
```

Séparation claire entre la couche de présentation (pages et composants) et la couche de données (hooks custom dans `store.ts`). Aucun backend n'est connecté actuellement.

---

## 2️⃣ Structure des dossiers

```
├── public/                     # Fichiers statiques (favicon, robots.txt)
├── src/
│   ├── assets/                 # Images et médias importés
│   ├── components/
│   │   ├── ui/                 # Composants shadcn/ui (Button, Card, Table, etc.)
│   │   ├── AppLayout.tsx       # Layout principal avec sidebar + header mobile
│   │   ├── NavLink.tsx         # Lien de navigation (non utilisé actuellement)
│   │   └── StatusBadge.tsx     # Badge coloré par statut de post
│   ├── hooks/
│   │   ├── use-mobile.tsx      # Détection mobile
│   │   └── use-toast.ts       # Hook toast notifications
│   ├── lib/
│   │   ├── store.ts            # Hooks de gestion d'état (CRUD posts, logs, analytics, settings)
│   │   ├── types.ts            # Types TypeScript (Post, Log, PostAnalytics, AppSettings)
│   │   └── utils.ts            # Utilitaire cn() pour classes conditionnelles
│   ├── pages/
│   │   ├── Index.tsx           # Dashboard
│   │   ├── Posts.tsx           # Éditeur et historique de posts
│   │   ├── Scheduler.tsx       # File d'attente et simulation de publication
│   │   ├── Logs.tsx            # Journal filtrable des événements
│   │   ├── Analytics.tsx       # Graphiques et métriques
│   │   ├── Settings.tsx        # Configuration API et scheduler
│   │   └── NotFound.tsx        # Page 404
│   ├── test/                   # Tests Vitest
│   ├── App.tsx                 # Routes et providers
│   ├── App.css                 # Styles globaux additionnels
│   ├── index.css               # Design tokens (couleurs HSL, dark mode)
│   └── main.tsx                # Point d'entrée React
├── architecture.md             # Ce fichier
├── tailwind.config.ts          # Configuration Tailwind + tokens custom
├── vite.config.ts              # Configuration Vite
└── package.json
```

---

## 3️⃣ Pages principales

### Dashboard (`/` — `Index.tsx`)

- **Rôle** : Vue d'ensemble de l'activité
- **Composants** : Cards statistiques, liste des posts récents, activité récente (logs), impressions totales
- **Interactions** : Lecture seule — agrège les données des hooks `usePosts`, `useLogs`, `useSettings`, `useAnalytics`
- **Backend** : Aucun — lecture localStorage

### Posts (`/posts` — `Posts.tsx`)

- **Rôle** : Création, modification et suppression de tweets
- **Composants** : Textarea avec compteur 280 caractères, Input datetime-local, Table historique, StatusBadge
- **Interactions** :
  - Créer un post → `addPost()` + `addLog('scheduled')`
  - Modifier → `updatePost()` + `addLog('scheduled')`
  - Supprimer → `deletePost()`
- **États locaux** : `content`, `scheduledAt`, `editingId`

### Scheduler (`/scheduler` — `Scheduler.tsx`)

- **Rôle** : Gestion de la file d'attente et simulation de publication
- **Composants** : Cards statut/fréquence/publiés, liste des posts `scheduled` triés par date
- **Interactions** :
  - Toggle scheduler on/off → `updateSettings({ scheduler_active })`
  - Bouton "Simuler" → `updatePost(status: 'published')` + `addLog('published')` + `addAnalytics(postId)`
- **Backend** : Aucun — publication simulée côté client

### Logs (`/logs` — `Logs.tsx`)

- **Rôle** : Journal détaillé des événements
- **Composants** : Select filtre type, Input filtre date, liste de logs avec dot coloré
- **Interactions** : Filtrage par `event_type` et date, lien vers la page Posts
- **Backend** : Aucun — lecture localStorage

### Analytics (`/analytics` — `Analytics.tsx`)

- **Rôle** : Visualisation des métriques sur 7 jours
- **Composants** : Cards totaux (impressions, likes, retweets, clicks, CTR), BarChart impressions, LineChart CTR, Top 5 posts
- **Interactions** : Lecture seule avec calculs `useMemo`
- **Backend** : Aucun — données simulées

### Paramètres (`/settings` — `Settings.tsx`)

- **Rôle** : Configuration des clés API X et du scheduler
- **Composants** : Inputs password (api_key, api_secret, access_token), Select fréquence, Switch scheduler, Bouton sauvegarder
- **Interactions** : `updateSettings()` en temps réel + toast de confirmation
- **Backend** : Aucun — sauvegarde localStorage

---

## 4️⃣ Composants clés

### `AppLayout`

- **Props** : `children: React.ReactNode`
- **Rôle** : Sidebar fixe sur desktop (260px), header avec Sheet mobile
- **Logique** : `useLocation()` pour surligner le lien actif
- **Navigation** : 6 items (Dashboard, Posts, Scheduler, Logs, Analytics, Paramètres)

### `StatusBadge`

- **Props** : `status: PostStatus` (`draft | scheduled | published | failed`)
- **Rôle** : Affiche un badge coloré selon le statut
- **Couleurs** : Utilise les tokens CSS `--status-draft`, `--status-scheduled`, `--status-published`, `--status-failed`

### Hooks métier (`store.ts`)

| Hook             | Données                  | Opérations                              |
|------------------|--------------------------|-----------------------------------------|
| `usePosts()`     | `Post[]`                 | `addPost`, `updatePost`, `deletePost`   |
| `useLogs()`      | `Log[]`                  | `addLog`                                |
| `useAnalytics()` | `PostAnalytics[]`        | `addAnalytics` (données aléatoires)     |
| `useSettings()`  | `AppSettings`            | `updateSettings`                        |

Tous utilisent `useLocalStorage<T>()` — un hook générique qui synchronise l'état React avec `localStorage`.

---

## 5️⃣ Gestion des données

### Modèles

```
Post {
  id: UUID
  content: string (max 280)
  scheduled_at: ISO timestamp
  status: draft | scheduled | published | failed
  created_at: ISO timestamp
}

Log {
  id: UUID
  post_id: UUID (FK → Post)
  event_type: scheduled | published | error
  message: string
  created_at: ISO timestamp
}

PostAnalytics {
  id: UUID
  post_id: UUID (FK → Post)
  impressions: number
  likes: number
  retweets: number
  clicks: number
  ctr: float
}

AppSettings {
  api_key: string
  api_secret: string
  access_token: string
  scheduler_frequency: '5min' | '15min' | '1h'
  scheduler_active: boolean
}
```

### Relations

- **1 Post → N Logs** (via `post_id`)
- **1 Post → 1 PostAnalytics** (via `post_id`)

### Flux CRUD

```
Utilisateur → Page (UI) → Hook (store.ts) → localStorage
                                          ← setState (re-render)
```

### Connexion UI ↔ Backend

**Actuellement aucune.** Les données sont stockées dans `localStorage` sous les clés :
- `xauto_posts`
- `xauto_logs`
- `xauto_analytics`
- `xauto_settings`

---

## 6️⃣ Authentification & rôles

**Non implémentée.** L'application est un outil interne sans système d'authentification. Toutes les routes sont accessibles publiquement.

---

## 7️⃣ Paiement (Stripe)

**Non implémenté.** Aucun plan, gating ou checkout n'est prévu pour le MVP.

---

## 8️⃣ Flux complet d'un utilisateur

```
1. L'utilisateur ouvre l'application → Dashboard (/)
2. Il navigue vers Posts (/posts)
3. Il rédige un tweet (≤ 280 caractères)
4. Il choisit une date/heure de publication
5. Il clique "Programmer"
   → addPost() crée le post avec status "scheduled"
   → addLog() enregistre l'événement "scheduled"
6. Il navigue vers Scheduler (/scheduler)
7. Il voit le post dans la file d'attente
8. Il clique "Simuler"
   → updatePost() passe le status à "published"
   → addLog() enregistre "published"
   → addAnalytics() génère des métriques aléatoires
9. Il navigue vers Analytics (/analytics)
   → Graphiques mis à jour avec les nouvelles données
10. Il navigue vers Logs (/logs)
    → Les événements scheduled et published sont visibles
```

---

## 9️⃣ Étapes suivantes pour terminer le projet

### 🔴 Priorité haute — Backend & persistance

1. **Activer Cloud** pour obtenir une base de données PostgreSQL et des fonctions serverless
2. **Créer les tables** `posts`, `logs`, `analytics`, `settings` en base de données (migration SQL)
3. **Remplacer localStorage par des appels Supabase** (CRUD via `@supabase/supabase-js`)
4. **Ajouter des Row Level Security (RLS)** policies pour protéger les données

### 🟠 Priorité haute — Publication réelle via API X

5. **Créer une Edge Function** `publish-tweet` qui :
   - Lit les clés API depuis la table `settings` (ou les secrets Cloud)
   - Envoie le tweet via l'API X (OAuth 1.0a)
   - Met à jour le statut du post (`published` ou `failed`)
   - Crée un log détaillé
6. **Créer un Cron Job** (pg_cron ou Edge Function scheduled) qui :
   - Vérifie `scheduler_active = true`
   - Sélectionne les posts `scheduled` où `scheduled_at ≤ now()`
   - Appelle la fonction de publication
   - Respecte la fréquence configurée

### 🟡 Priorité moyenne — Améliorations UX

7. **Ajouter l'authentification** (email/password) pour sécuriser l'accès
8. **Stocker les clés API dans les secrets Cloud** plutôt qu'en clair dans la base
9. **Ajouter un mode brouillon** (status "draft") avec sauvegarde automatique
10. **Notifications toast en temps réel** lors de la publication automatique

### 🟢 Priorité basse — Polish

11. **Remplacer les analytics simulées** par les vraies métriques de l'API X (endpoint `GET /2/tweets/:id`)
12. **Ajouter la pagination** dans les tableaux (posts, logs)
13. **Export CSV** des analytics
14. **Tests unitaires** pour les hooks métier et les Edge Functions
15. **SEO et meta tags** (titre, description, Open Graph)

---

## 🔧 Points d'amélioration techniques

| Aspect               | État actuel                     | Amélioration                                         |
|-----------------------|---------------------------------|------------------------------------------------------|
| Persistance           | localStorage                    | PostgreSQL via Lovable Cloud                         |
| Sécurité clés API     | Stockées en clair côté client   | Secrets chiffrés côté serveur                        |
| Publication           | Simulation côté client          | Edge Function avec appel API X réel                  |
| Scheduler             | Manuel (bouton "Simuler")       | Cron automatique côté serveur                        |
| Analytics             | Données aléatoires              | Métriques réelles via API X                          |
| Auth                  | Aucune                          | Email/password via Lovable Cloud                     |
| État partagé          | Hooks indépendants par page     | Context global ou React Query + backend              |
| Tests                 | Fichier exemple uniquement      | Tests unitaires et d'intégration complets            |
| Performance           | Re-renders inutiles possibles   | React.memo, useMemo stratégique                      |
