# RelayChat — Analyse Complete du Projet
## Application de Messagerie Instantanee Distribuee

---

## 1. Presentation Generale

**RelayChat** est une application de messagerie instantanee distribuee en temps reel, conçue comme un SaaS professionnel (style Slack / WhatsApp / Notion).

| Metrique | Valeur |
|----------|--------|
| Fichiers source | 76 |
| Lignes de code | ~5 730 |
| Type | Application web full-stack temps reel |
| Architecture | Client-Serveur distribue (2 instances synchronisees) |
| Modele | SaaS (Software as a Service) |

---

## 2. Stack Technique

| Couche | Technologie | Version | Role |
|--------|------------|---------|------|
| **Frontend** | Next.js (App Router) | 14.x | Framework React full-stack, SSR |
| **UI Library** | React | 18.x | Interface utilisateur |
| **Langage** | TypeScript + JavaScript | 6.x / ES2022 | Typage statique + runtime |
| **Temps reel** | Socket.IO | 4.8 | Communication WebSocket bidirectionnelle |
| **Base de donnees** | MongoDB + Mongoose | 8.x | Stockage NoSQL, ODM |
| **Cache / Sync** | Redis + @socket.io/redis-adapter | 5.x / 8.x | Synchronisation multi-instances (pub/sub) |
| **Authentification** | NextAuth.js | 4.x | Sessions JWT, provider Credentials |
| **Hashage** | bcryptjs | 3.x | Hashage mots de passe (10 rounds) |
| **Animations** | Framer Motion | 12.x | Transitions et animations fluides |
| **Icons** | Lucide React | 1.x | Systeme d'icones SVG coherent |
| **CSS** | Tailwind CSS + CSS Variables | 3.x | Design system, theme dark/light |
| **Validation** | Zod | 4.x | Validation de schemas |
| **Conteneurisation** | Docker | - | Redis + MongoDB en containers |
| **Font** | Inter (Google Fonts) | - | Typographie moderne |

---

## 3. Architecture du Systeme

### 3.1 Diagramme d'Architecture Globale

```
                         ┌──────────────────┐
                         │   NAVIGATEUR      │
                         │   (React SPA)     │
                         │                   │
                         │  Next.js Frontend │
                         │  + Socket.IO      │
                         │    Client         │
                         └────────┬─────────┘
                                  │
                    HTTP (REST API) + WebSocket
                                  │
                 ┌────────────────┴────────────────┐
                 │                                  │
        ┌────────────────┐               ┌────────────────┐
        │  INSTANCE 1     │               │  INSTANCE 2     │
        │  (port 3001)    │               │  (port 3002)    │
        │                 │               │                 │
        │  server.js      │               │  server.js      │
        │  ├─ Next.js SSR │               │  ├─ Next.js SSR │
        │  ├─ Socket.IO   │               │  ├─ Socket.IO   │
        │  ├─ API Routes  │               │  ├─ API Routes  │
        │  └─ Middleware   │               │  └─ Middleware   │
        └───────┬─────────┘               └───────┬─────────┘
                │                                  │
                └──────────┬───────────────────────┘
                           │
              ┌────────────┴────────────┐
              │                         │
     ┌────────────────┐       ┌────────────────┐
     │     Redis       │       │    MongoDB      │
     │   (pub/sub)     │       │  (relaychat)    │
     │                 │       │                 │
     │  Port 6379      │       │  Port 27017     │
     │                 │       │                 │
     │  Roles:         │       │  8 collections: │
     │  - Sync events  │       │  - users        │
     │  - Cross-inst.  │       │  - messages      │
     │    messaging    │       │  - friendrequests│
     │                 │       │  - friendships   │
     └────────────────┘       │  - blocks        │
                               │  - groups        │
                               │  - offlinequeues │
                               │  - userpreferences│
                               └────────────────┘
```

### 3.2 Pourquoi 2 instances ?
- **Haute disponibilite** : si une instance tombe, l'autre continue
- **Scalabilite** : demontre la capacite a scaler horizontalement
- **Redis comme broker** : synchronise les evenements Socket.IO entre instances
- **MongoDB partage** : les deux instances lisent/ecrivent dans la meme DB

### 3.3 Flux de Communication

```
Utilisateur A (Instance 1)        Utilisateur B (Instance 2)
        │                                  │
        │  1. message:send ──────►  Server 1
        │                           │
        │                           │  2. Save to MongoDB
        │                           │
        │                           │  3. io.to(room).emit()
        │                           │     ──── Redis Pub/Sub ────►  Server 2
        │                           │                               │
        │  4. message:receive  ◄────┘                               │
        │                                   5. message:receive  ◄───┘
        │                                          │
```

---

## 4. Structure Detaillee du Projet

```
messagerie-instantanee/
│
├── server.js                          # Point d'entree — Serveur Socket.IO + Next.js
│
├── lib/                               # Modules serveur (CommonJS pour server.js)
│   ├── db.js                          # Connexion singleton MongoDB
│   ├── models.js                      # Schemas Mongoose (User, Message, etc.)
│   ├── messages.js                    # CRUD messages (addMessage, getMessages, etc.)
│   ├── offline-queue.js               # File d'attente messages hors ligne
│   └── read-receipts.js               # Gestion accuses de lecture
│
├── src/
│   ├── app/                           # === PAGES (Next.js App Router) ===
│   │   ├── page.tsx                   # Landing page SaaS (/)
│   │   ├── layout.tsx                 # Layout racine (providers)
│   │   ├── globals.css                # Design system complet
│   │   │
│   │   ├── (auth)/                    # Groupe de routes auth
│   │   │   ├── login/page.tsx         # Page connexion (/login)
│   │   │   └── register/page.tsx      # Page inscription (/register)
│   │   │
│   │   ├── chat/
│   │   │   └── [roomId]/page.tsx      # Page chat principale (/chat/[roomId])
│   │   │
│   │   ├── settings/page.tsx          # Page parametres (/settings)
│   │   │
│   │   ├── profile/
│   │   │   └── [username]/page.tsx    # Page profil (/profile/[username])
│   │   │
│   │   └── api/                       # === API REST ===
│   │       ├── auth/
│   │       │   ├── [...nextauth]/route.ts    # NextAuth handler
│   │       │   └── change-password/route.ts  # Changement mot de passe
│   │       ├── register/route.ts             # Inscription
│   │       ├── users/route.ts                # Liste utilisateurs
│   │       ├── upload/route.ts               # Upload fichiers
│   │       ├── preferences/route.ts          # Preferences utilisateur
│   │       ├── user/status/route.ts          # Statut utilisateur
│   │       ├── profile/
│   │       │   ├── route.ts                  # Profil propre (GET/PATCH)
│   │       │   └── [username]/route.ts       # Profil public (GET)
│   │       ├── friends/
│   │       │   ├── request/route.ts          # Envoyer demande
│   │       │   ├── accept/route.ts           # Accepter
│   │       │   ├── decline/route.ts          # Refuser
│   │       │   └── list/route.ts             # Lister amis + demandes
│   │       ├── block/
│   │       │   ├── route.ts                  # Bloquer / Debloquer
│   │       │   └── list/route.ts             # Liste bloques
│   │       ├── groups/
│   │       │   ├── create/route.ts           # Creer groupe
│   │       │   ├── list/route.ts             # Lister groupes
│   │       │   └── [groupId]/
│   │       │       ├── route.ts              # GET/PATCH/DELETE groupe
│   │       │       ├── members/route.ts      # Ajouter/Retirer membre
│   │       │       ├── admins/route.ts       # Promouvoir/Demoter admin
│   │       │       └── leave/route.ts        # Quitter groupe
│   │       └── chat/
│   │           ├── recent/route.ts           # Chats recents + unread
│   │           ├── pin/route.ts              # Epingler / Desepingler
│   │           └── mute/route.ts             # Mute / Unmute
│   │
│   ├── components/                    # === COMPOSANTS REACT ===
│   │   ├── Rail.tsx                   # Barre navigation gauche (icons)
│   │   ├── Sidebar.tsx                # Panneau lateral (pinned/recent/online)
│   │   ├── ChatListItem.tsx           # Item de chat reutilisable (badge, status)
│   │   ├── ContextMenu.tsx            # Menu contextuel (clic droit)
│   │   ├── MessageList.tsx            # Liste des messages + scroll
│   │   ├── MessageBubble.tsx          # Bulle de message (texte, fichiers, reactions)
│   │   ├── MessageInput.tsx           # Zone saisie (drag&drop, @mentions, fichiers)
│   │   ├── TypingIndicator.tsx        # "X is typing..."
│   │   ├── EmojiPicker.tsx            # Grille emojis (24 emojis)
│   │   ├── SearchModal.tsx            # Recherche avancee (filtres)
│   │   ├── SplitPanel.tsx             # Vue split screen
│   │   ├── AddFriendModal.tsx         # Modal ajout ami
│   │   ├── CreateGroupModal.tsx       # Modal creation groupe
│   │   └── GroupSettingsModal.tsx      # Modal parametres groupe
│   │
│   ├── contexts/
│   │   └── ThemeContext.tsx            # Provider theme dark/light
│   │
│   ├── hooks/                         # === HOOKS REACT ===
│   │   ├── useSocket.ts               # Socket.IO context (coeur temps reel)
│   │   ├── useTyping.ts               # Indicateur de frappe
│   │   ├── useNotifications.ts        # Notifications navigateur
│   │   └── useRecentChats.ts          # Chats recents (API)
│   │
│   ├── lib/                           # === COUCHE DONNEES (TypeScript) ===
│   │   ├── db.ts                      # Connexion MongoDB singleton
│   │   ├── auth.ts                    # Configuration NextAuth
│   │   ├── friends.ts                 # Logique amis (MongoDB)
│   │   ├── blocks.ts                  # Logique blocage (MongoDB)
│   │   ├── groups.ts                  # Logique groupes (MongoDB)
│   │   └── avatar.ts                  # Couleurs avatars dynamiques
│   │
│   ├── models/                        # === SCHEMAS MONGOOSE ===
│   │   ├── User.ts                    # Utilisateur
│   │   ├── Message.ts                 # Message
│   │   ├── Friend.ts                  # FriendRequest + Friendship
│   │   ├── Block.ts                   # Blocage
│   │   ├── Group.ts                   # Groupe
│   │   ├── OfflineQueue.ts            # File offline
│   │   ├── ReadReceipt.ts             # Accuses de lecture
│   │   └── UserPreferences.ts         # Preferences (statut, pins, mutes)
│   │
│   └── types/
│       └── chat.ts                    # Types TypeScript partages
│
├── public/uploads/                    # Fichiers uploades
├── .env                               # Variables d'environnement
├── package.json                       # Dependances
├── next.config.js                     # Configuration Next.js
├── tsconfig.json                      # Configuration TypeScript
└── tailwind.config.ts                 # Configuration Tailwind CSS
```

---

## 5. Base de Donnees MongoDB — Schema Complet

### 5.1 Vue d'ensemble des collections

```
Base: relaychat
│
├── users              # Comptes utilisateurs
├── messages           # Messages de chat
├── friendrequests     # Demandes d'amitie en attente
├── friendships        # Relations d'amitie etablies
├── blocks             # Utilisateurs bloques
├── groups             # Groupes de discussion
├── offlinequeues      # Messages en attente (hors ligne)
├── userpreferences    # Preferences utilisateur
└── readreceipts       # Accuses de lecture
```

### 5.2 Collection `users`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | ID MongoDB |
| `username` | String | unique, index | Nom d'utilisateur |
| `email` | String | unique, index | Email |
| `passwordHash` | String | required | Hash bcrypt (10 rounds) |
| `bio` | String | default: '' | Biographie |
| `avatarColor` | String | default: '' | Couleur avatar personnalisee |
| `createdAt` | Number | timestamp | Date d'inscription |
| `lastSeen` | Number | timestamp | Derniere connexion |
| `status` | String | enum: online/away/busy/offline | Statut actuel |

### 5.3 Collection `messages`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `id` | String | unique | UUID v4 du message |
| `roomId` | String | index | Identifiant du salon |
| `text` | String | default: '' | Contenu texte |
| `sender` | String | required | Auteur |
| `timestamp` | Number | index compose | Horodatage |
| `editedAt` | Number | optionnel | Derniere modification |
| `deleted` | Boolean | default: false | Soft delete |
| `reactions` | Mixed | `{"emoji": ["user1"]}` | Reactions emoji |
| `files` | Array | `[{name, url, type, size}]` | Fichiers joints |
| `mentions` | Array | `["username"]` | Utilisateurs mentionnes |
| `linkPreview` | Mixed | `{url, title?, desc?}` | Apercu de lien |
| `status` | String | enum: sent/delivered/seen | Statut livraison |

**Index compose** : `{ roomId: 1, timestamp: 1 }`

### 5.4 Collection `friendrequests`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `from` | String | required | Expediteur |
| `to` | String | required | Destinataire |
| `timestamp` | Number | auto | Date demande |

**Index unique compose** : `{ from: 1, to: 1 }`

### 5.5 Collection `friendships`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `users` | [String, String] | required | Les 2 amis |
| `since` | Number | auto | Date d'amitie |

**Index** : `{ users: 1 }`

### 5.6 Collection `blocks`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `blocker` | String | required | Celui qui bloque |
| `blocked` | String | required | Celui qui est bloque |
| `timestamp` | Number | auto | Date blocage |

**Index unique compose** : `{ blocker: 1, blocked: 1 }`

### 5.7 Collection `groups`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `id` | String | unique | Format: `group:{uuid}` |
| `name` | String | required | Nom du groupe |
| `members` | [String] | required | Liste membres |
| `admins` | [String] | default: [] | Liste admins |
| `createdBy` | String | required | Createur |
| `createdAt` | Number | auto | Date creation |
| `description` | String | default: '' | Description |
| `settings` | Mixed | `{onlyAdminsCanPost?, onlyAdminsCanAddMembers?}` | Parametres |

### 5.8 Collection `offlinequeues`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `username` | String | index | Destinataire hors ligne |
| `message` | Mixed | required | Message complet |
| `createdAt` | Number | auto | Date mise en file |

### 5.9 Collection `userpreferences`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `username` | String | unique, index | Utilisateur |
| `status` | String | enum: online/away/busy | Statut choisi |
| `pinnedChats` | [String] | default: [] | Chats epingles |
| `mutedChats` | [String] | default: [] | Chats mutes |
| `notificationsEnabled` | Boolean | default: true | Notifs actives |

### 5.10 Collection `readreceipts`
| Champ | Type | Contrainte | Description |
|-------|------|------------|-------------|
| `roomId` | String | required | Salon |
| `username` | String | required | Utilisateur |
| `lastReadTimestamp` | Number | default: 0 | Dernier message lu |
| `lastDeliveredTimestamp` | Number | default: 0 | Dernier message livre |

**Index unique compose** : `{ roomId: 1, username: 1 }`

---

## 6. Fonctionnalites Completes

### 6.1 Authentification & Comptes
| Fonctionnalite | Description | API / Fichier |
|----------------|-------------|---------------|
| Inscription | Username + email + password (min 6 car) | `POST /api/register` |
| Connexion | Email + password → JWT token | NextAuth CredentialsProvider |
| Deconnexion | Invalidation session cote client | `signOut()` dans Sidebar |
| Changement MDP | Ancien + nouveau + confirmation | `POST /api/auth/change-password` |
| Hashage | bcrypt 10 rounds | `bcryptjs` |
| Sessions | JWT stocke en cookie httpOnly | NextAuth strategy: 'jwt' |

### 6.2 Messagerie Temps Reel
| Fonctionnalite | Description | Event Socket.IO |
|----------------|-------------|-----------------|
| Envoi message | Texte + fichiers + mentions | `message:send` → `message:receive` |
| Edition | Modifier son propre message | `message:edit` → `message:edited` |
| Suppression | Soft delete (texte efface, flag deleted) | `message:delete` → `message:deleted` |
| Reactions emoji | Toggle 24 emojis sur messages | `message:react` → `message:reacted` |
| Historique | 200 derniers messages depuis MongoDB | `room:join` → `room:history` |
| Frappe | "X is typing..." avec debounce | `typing:start/stop` → `typing:update` |
| Groupement | Meme sender consecutif = pas d'avatar repete | MessageList.tsx (5 min gap) |

### 6.3 Accuses de Lecture (Read Receipts)
| Statut | Icone | Description |
|--------|-------|-------------|
| **sent** | ✔ (gris) | Message enregistre en DB |
| **delivered** | ✔✔ (gris) | Destinataire en ligne |
| **seen** | ✔✔ (bleu) | Destinataire a ouvert la conversation |

**Flux technique** :
```
1. Envoi → status = 'sent' (sauve en MongoDB)
2. Si destinataire online → status = 'delivered' (emit message:status)
3. Destinataire ouvre le DM → room:join → status = 'seen' (emit message:status)
```

### 6.4 Systeme de Salons
| Type | Format roomId | Exemple | Description |
|------|---------------|---------|-------------|
| Channel | `general`, `random`, `tech` | `#general` | Salons publics fixes |
| DM | `dm:{user1}:{user2}` (trie alpha) | `dm:alice:bob` | Message prive |
| Groupe | `group:{uuid}` | `group:a1b2c3d4` | Groupe personnalise |

### 6.5 Systeme d'Amis
| Action | API | Methode |
|--------|-----|---------|
| Envoyer demande | `/api/friends/request` | POST `{ to }` |
| Accepter | `/api/friends/accept` | POST `{ from }` |
| Refuser | `/api/friends/decline` | POST `{ from }` |
| Lister amis + demandes | `/api/friends/list` | GET → `{ friends, incoming, outgoing }` |

### 6.6 Groupes Avances
| Action | API | Methode | Permission |
|--------|-----|---------|------------|
| Creer | `/api/groups/create` | POST | Tout utilisateur |
| Lister | `/api/groups/list` | GET | Membre |
| Modifier nom/desc | `/api/groups/[id]` | PATCH | Admin |
| Supprimer | `/api/groups/[id]` | DELETE | Createur |
| Ajouter membre | `/api/groups/[id]/members` | POST | Admin (ou tous selon settings) |
| Retirer membre | `/api/groups/[id]/members` | DELETE | Admin |
| Promouvoir admin | `/api/groups/[id]/admins` | POST | Admin |
| Demoter admin | `/api/groups/[id]/admins` | DELETE | Createur |
| Quitter | `/api/groups/[id]/leave` | POST | Membre |

**Regles** :
- Le createur est automatiquement admin
- Si le dernier admin quitte, le plus ancien membre est promu
- Si tous les membres quittent, le groupe est supprime

### 6.7 Blocage
| Action | API | Methode |
|--------|-----|---------|
| Bloquer | `/api/block` | POST `{ username }` |
| Debloquer | `/api/block` | DELETE `{ username }` |
| Liste bloques | `/api/block/list` | GET → `{ blocked: [] }` |

### 6.8 Upload Fichiers
| Propriete | Valeur |
|-----------|--------|
| Endpoint | `POST /api/upload` (multipart/form-data) |
| Limite taille | 10 MB par fichier |
| Types autorises | JPEG, PNG, GIF, WebP, SVG, PDF, TXT, CSV, JSON, ZIP, Word, Excel |
| Stockage | `public/uploads/{uuid}.{ext}` |
| Interaction | Drag & Drop + bouton attachement |
| Affichage | Images inline, fichiers avec bouton download |

### 6.9 Presence & Statut Utilisateur
| Statut | Couleur | Description |
|--------|---------|-------------|
| **online** | 🟢 Vert | Connecte et actif |
| **away** | 🟡 Jaune | Absent |
| **busy** | 🔴 Rouge | Ne pas deranger |
| **offline** | ⚪ Gris | Deconnecte |

**Persistence** : Le statut (online/away/busy) est sauvegarde dans `userpreferences`. Sur deconnexion → `offline` automatique. Sur reconnexion → restaure le statut precedent.

### 6.10 Sidebar Intelligente
| Section | Description |
|---------|-------------|
| **Pinned** 📌 | Chats epingles par l'utilisateur |
| **Recent** 🕒 | Tous les chats tries par dernier message |
| **Online** 🟢 | Utilisateurs en ligne avec status dot |

**Fonctionnalites** :
- Badges non-lus (cercle rouge avec compteur)
- Preview dernier message + timestamp
- Clic droit → menu contextuel (Pin/Unpin, Mute/Unmute)
- Chat actif : fond bleu + bordure gauche
- Icone mute (BellOff) sur les chats mutes
- Sections collapsibles avec animation

### 6.11 @Mentions
- Taper `@` → autocomplete des utilisateurs
- Navigation clavier (fleches + Tab/Enter)
- Indicateur en ligne (point vert/gris)
- Surlignage bleu dans les messages

### 6.12 Recherche Avancee
| Filtre | Description |
|--------|-------------|
| All | Recherche textuelle dans tous les messages |
| My messages | Filtre par messages propres |
| Files | Messages avec fichiers joints |
| Mentions | Messages ou l'utilisateur est mentionne |

### 6.13 Split Screen
- Bouton dans le header du chat
- Ouvre un second panneau avec selection de room
- Chaque panneau a ses propres messages/input/typing

### 6.14 Notifications
| Type | Description |
|------|-------------|
| Browser | Notification OS quand tab pas focus |
| Badge global | Compteur rouge sur le logo |
| Tab title | `(3) RelayChat` dans l'onglet navigateur |
| Mute | Pas de notification pour les chats mutes |
| Toggle | Notifications ON/OFF dans Settings |

### 6.15 Theme Dark/Light
| Theme | Couleurs cles |
|-------|---------------|
| **Dark** (defaut) | `#0B1220` fond, `#0F172A` surface, `#3B82F6` accent |
| **Light** | `#FFFFFF` fond, `#F8FAFC` surface, `#3B82F6` accent |

- Toggle dans le Rail (icone Lune/Soleil)
- Toggle dans Settings (cartes cliquables)
- Persistance localStorage
- Script anti-flash dans `<head>`
- Glassmorphism (blur) sur sidebar et header

---

## 7. Protocole Socket.IO — Evenements Complets

### 7.1 Client → Serveur

| Evenement | Payload | Description |
|-----------|---------|-------------|
| `room:join` | `{ roomId }` | Rejoindre un salon |
| `room:leave` | `{ roomId }` | Quitter un salon |
| `message:send` | `{ roomId, text, files?, mentions? }` | Envoyer un message |
| `message:edit` | `{ roomId, messageId, newText }` | Editer un message |
| `message:delete` | `{ roomId, messageId }` | Supprimer un message |
| `message:react` | `{ roomId, messageId, emoji }` | Reagir avec emoji |
| `message:seen` | `{ roomId }` | Marquer comme lu |
| `typing:start` | `{ roomId }` | Debut de frappe |
| `typing:stop` | `{ roomId }` | Fin de frappe |
| `friend:request` | `{ to }` | Notification demande ami |
| `friend:accepted` | `{ to }` | Notification ami accepte |
| `user:status:set` | `{ status }` | Changer son statut |

### 7.2 Serveur → Client

| Evenement | Payload | Description |
|-----------|---------|-------------|
| `room:history` | `{ roomId, messages[] }` | Historique du salon |
| `message:receive` | `ChatMessage` | Nouveau message |
| `message:edited` | `ChatMessage` | Message modifie |
| `message:deleted` | `ChatMessage` | Message supprime |
| `message:reacted` | `ChatMessage` | Reaction mise a jour |
| `message:status` | `{ roomId, status, upToTimestamp? }` | Mise a jour statut lecture |
| `typing:update` | `{ roomId, users[] }` | Utilisateurs en frappe |
| `presence:update` | `{ userId, status, lastSeen? }` | Changement presence |
| `presence:list` | `[{ username, status }]` | Liste utilisateurs en ligne |
| `user:status:changed` | `{ username, status }` | Changement statut |
| `friend:request:received` | `{ from }` | Demande ami recue |
| `friend:accepted` | `{ from }` | Ami accepte |

---

## 8. Securite

| Mesure | Implementation | Fichier |
|--------|---------------|---------|
| Hashage MDP | bcrypt 10 rounds | register/route.ts |
| JWT Sessions | NextAuth httpOnly cookies | auth.ts |
| Rate Limiting | 10 messages / 5 secondes / socket | server.js |
| Sanitisation | Strip balises HTML, max 2000 caracteres | server.js |
| Validation upload | Whitelist MIME, 10MB max | upload/route.ts |
| Auth sur API | `getServerSession()` sur chaque route | Toutes les routes |
| Ownership check | Edit/delete : seul l'auteur peut modifier | server.js |
| Changement MDP | Verification ancien MDP avant update | change-password/route.ts |

---

## 9. Design System

### 9.1 Palette de Couleurs (Dark — par defaut)

| Variable CSS | Valeur | Usage |
|-------------|--------|-------|
| `--bg-void` | `#0B1220` | Fond Rail |
| `--bg-base` | `#0F172A` | Fond principal |
| `--bg-surface` | `#131c31` | Fond Sidebar, cartes |
| `--bg-elevated` | `#1E293B` | Fond survol, elements eleves |
| `--bg-hover` | `#263352` | Hover actif |
| `--accent` | `#3B82F6` | Bleu principal (boutons, liens, actif) |
| `--accent-hover` | `#60a5fa` | Bleu survol |
| `--text-primary` | `#E5E7EB` | Texte principal |
| `--text-secondary` | `#94A3B8` | Texte secondaire |
| `--text-muted` | `#64748b` | Texte attenue |
| `--online` | `#34d399` | Vert en ligne |
| `--danger` | `#f87171` | Rouge erreur/suppression |

### 9.2 Composants UI Standardises
| Classe CSS | Description |
|-----------|-------------|
| `.btn-primary` | Bouton bleu avec glow au hover |
| `.btn-ghost` | Bouton transparent |
| `.btn-danger` | Bouton rouge |
| `.input` | Champ de saisie avec focus ring bleu |
| `.badge` | Badge rouge notification |
| `.label` | Label uppercase tracking |
| `.glass` | Glassmorphism (backdrop-filter blur) |
| `.online-dot` | Point vert anime (pulse) |
| `.mention` | Surlignage @mention |
| `.spinner` | Animation chargement |

### 9.3 Typographie
- **Police** : Inter (Google Fonts)
- **Radius standard** : `--radius: 12px`
- **Radius large** : `--radius-lg: 16px`
- **Radius xl** : `--radius-xl: 20px`
- **Ombres** : `--shadow-sm`, `--shadow-md`, `--shadow-lg`

### 9.4 Animations (Framer Motion)
| Animation | Description | Usage |
|-----------|-------------|-------|
| `fadeIn` | Fondu entrant + translate Y | Messages, modals |
| `slideIn` | Glissement horizontal | Sidebar items |
| `onlinePulse` | Pulsation point vert | Status en ligne |
| `glow` | Halo bleu clignotant | Message actif |
| `scale(1.05)` | Zoom leger au hover | Boutons Rail |

---

## 10. Pages de l'Application

| Page | URL | Description | Auth requise |
|------|-----|-------------|-------------|
| Landing | `/` | Page d'accueil SaaS, hero, features | Non |
| Login | `/login` | Formulaire connexion | Non |
| Register | `/register` | Formulaire inscription | Non |
| Chat | `/chat/[roomId]` | Interface de chat principale | Oui |
| Settings | `/settings` | Profil, theme, notifs, securite | Oui |
| Profile | `/profile/[username]` | Profil utilisateur public | Oui |

---

## 11. Flux Applicatifs Detailles

### 11.1 Flux d'Inscription
```
[Navigateur]                              [Serveur]                         [MongoDB]
     │                                        │                                │
     │  POST /api/register                    │                                │
     │  { username, email, password }  ──────►│                                │
     │                                        │  Valider champs                │
     │                                        │  Verifier unicite      ──────►│
     │                                        │                        ◄──────│
     │                                        │  bcrypt.hash(password)         │
     │                                        │  User.create()         ──────►│
     │                                        │                        ◄──────│
     │  201 Created                    ◄──────│                                │
     │                                        │                                │
     │  Redirect → /login                     │                                │
```

### 11.2 Flux d'Envoi de Message
```
[Expediteur]              [Socket.IO Server]              [MongoDB]           [Destinataire]
     │                           │                            │                     │
     │  message:send     ──────►│                            │                     │
     │  {roomId, text}          │                            │                     │
     │                          │  Rate limit check          │                     │
     │                          │  Sanitize text             │                     │
     │                          │  Extract @mentions          │                     │
     │                          │  Detect URLs               │                     │
     │                          │                            │                     │
     │                          │  Determine status:          │                     │
     │                          │  - recipient online?        │                     │
     │                          │    → 'delivered'            │                     │
     │                          │  - else → 'sent'           │                     │
     │                          │                            │                     │
     │                          │  Message.create()  ──────►│                     │
     │                          │                    ◄──────│                     │
     │                          │                            │                     │
     │  message:receive  ◄──────│                            │                     │
     │  (echo)                  │                            │                     │
     │                          │  io.to(roomId)     ──────────────────────────────►│
     │                          │  .emit('message:receive')                        │
     │                          │                            │                     │
     │                          │  If DM + offline:          │                     │
     │                          │  OfflineQueue.create()─────►│                     │
```

### 11.3 Flux de Lecture (Read Receipt)
```
[Destinataire]              [Socket.IO Server]              [MongoDB]           [Expediteur]
     │                           │                            │                     │
     │  room:join        ──────►│                            │                     │
     │  {roomId}                │                            │                     │
     │                          │  socket.join(roomId)       │                     │
     │                          │  Message.find()    ──────►│                     │
     │                          │                    ◄──────│                     │
     │  room:history     ◄──────│                            │                     │
     │                          │                            │                     │
     │                          │  ReadReceipt.upsert()─────►│                     │
     │                          │  Message.updateMany()──────►│                     │
     │                          │  (status → 'seen')         │                     │
     │                          │                            │                     │
     │                          │  message:status    ──────────────────────────────►│
     │                          │  {roomId, status:'seen'}                         │
     │                          │                            │                     │
     │                          │                            │   Update checkmarks  │
     │                          │                            │   ✔✔ → bleu         │
```

### 11.4 Flux de Connexion Socket.IO
```
1. Page chat monte → SocketProvider cree io() connection
2. Socket connect → charger UserPreferences depuis MongoDB
3. Mettre a jour User.status → emit presence:update avec statut
4. Flush offline queue → envoyer messages en attente
5. Si room en cours → room:join automatique
6. Charger room:history depuis MongoDB
7. Emit presence:list (tous les users en ligne + statuts)
```

### 11.5 Flux de Deconnexion
```
1. Socket disconnect detecte
2. User.updateOne({ lastSeen: now, status: 'offline' })
3. Emit presence:update { status: 'offline', lastSeen }
4. Reconstruire et emettre presence:list
5. Nettoyer typingUsers, rateLimits
```

---

## 12. Diagramme de Composants React

```
RootLayout (html > body)
├── SessionProvider (NextAuth)
│   └── ThemeProvider (dark/light)
│
├── LandingPage (/)
│   ├── Nav (glassmorphism, fixed)
│   ├── Hero (gradient text, CTA)
│   ├── Features Grid (8 cards, hover animation)
│   └── Footer
│
├── LoginPage (/login)
│   └── Form (email + password, Lucide icons, motion)
│
├── RegisterPage (/register)
│   └── Form (username + email + password, motion)
│
├── SettingsPage (/settings)
│   ├── Settings Sidebar (4 tabs)
│   └── Content Area
│       ├── Profile (avatar, bio, status selector)
│       ├── Appearance (light/dark toggle)
│       ├── Notifications (toggle switch, browser perms)
│       └── Security (change password, blocked users)
│
├── ProfilePage (/profile/[username])
│   └── Card (avatar, status badge, bio, lastSeen, block btn)
│
└── ChatRoomPage (/chat/[roomId])
    └── SocketProvider (WebSocket context)
        │
        ├── NotificationBridge (browser notifs, tab title)
        │
        ├── Rail (gauche, 64px)
        │   ├── Logo (gradient, unread badge)
        │   ├── Home button
        │   ├── Search button
        │   ├── Settings button
        │   ├── Theme toggle
        │   └── User avatar (status dot)
        │
        ├── Sidebar (260px, glassmorphism)
        │   ├── Header ("RelayChat", connected, add friend, settings)
        │   ├── Pinned Section (collapsible)
        │   │   └── ChatListItem[] (badge, mute, context menu)
        │   ├── Recent Section (collapsible)
        │   │   └── ChatListItem[] (last msg preview, time, badge)
        │   ├── Online Section (collapsible)
        │   │   └── User[] (avatar, status dot, status text)
        │   ├── Footer (user profile, status, logout)
        │   ├── AddFriendModal (search, send request, accept/decline)
        │   └── CreateGroupModal (name, select members)
        │
        ├── Main Chat Area (flex: 1)
        │   ├── Header (glassmorphism)
        │   │   ├── Room icon (#, user, group)
        │   │   ├── Room name + description
        │   │   ├── Split screen button
        │   │   ├── Search button
        │   │   └── Group settings (members count, gear icon)
        │   │
        │   ├── MessageList (scroll, auto-bottom)
        │   │   ├── Empty state (icon + motivating text)
        │   │   └── MessageBubble[] (grouped by sender + time)
        │   │       ├── Avatar (others only)
        │   │       ├── Sender name (groups)
        │   │       ├── Text (with @mention highlights, URL links)
        │   │       ├── File attachments (images inline, files download)
        │   │       ├── Link preview card
        │   │       ├── Reactions pills (emoji + count)
        │   │       ├── Timestamp + read receipt (✔ ✔✔ ✔✔blue)
        │   │       ├── "This message was deleted" indicator
        │   │       └── Action bar (hover: react, edit, delete)
        │   │           └── EmojiPicker (24 emojis grid)
        │   │
        │   ├── TypingIndicator ("X is typing...")
        │   │
        │   └── MessageInput
        │       ├── Mention autocomplete (popup, keyboard nav)
        │       ├── Pending files preview (thumbnails)
        │       ├── Attach button (file picker)
        │       ├── Textarea (auto-resize)
        │       ├── Send button (animated appear)
        │       └── Hints ("Enter to send", "@ to mention", "drag files")
        │
        ├── SplitPanel (optionnel, flex: 1)
        │   ├── Room selector (dropdown)
        │   ├── MessageList
        │   ├── TypingIndicator
        │   └── MessageInput
        │
        ├── SearchModal (fixed overlay)
        │   ├── Search input + ESC
        │   ├── Filters (All, Mine, Files, Mentions)
        │   └── Results (highlighted matches)
        │
        └── GroupSettingsModal (fixed overlay)
            ├── Group name + description (editable if admin)
            ├── Members list (avatar, role badges)
            ├── Add member (dropdown)
            ├── Promote/Demote/Remove buttons
            └── Leave/Delete group
```

---

## 13. API REST — Reference Complete

### 13.1 Authentification
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| POST | `/api/register` | `{ username, email, password }` | `201` ou erreur |
| POST | `/api/auth/change-password` | `{ currentPassword, newPassword }` | `{ success }` |

### 13.2 Utilisateurs
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| GET | `/api/users` | - | `{ users: ["name1", "name2"] }` |
| GET | `/api/profile` | - | Profil propre complet |
| PATCH | `/api/profile` | `{ bio?, avatarColor? }` | `{ success }` |
| GET | `/api/profile/[username]` | - | Profil public |
| PATCH | `/api/user/status` | `{ status: "away" }` | `{ success, status }` |

### 13.3 Preferences
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| GET | `/api/preferences` | - | `UserPreferences` complet |
| PATCH | `/api/preferences` | `{ status?, pinnedChats?, mutedChats?, notificationsEnabled? }` | Updated prefs |

### 13.4 Amis
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| POST | `/api/friends/request` | `{ to }` | `201` |
| POST | `/api/friends/accept` | `{ from }` | `200` |
| POST | `/api/friends/decline` | `{ from }` | `200` |
| GET | `/api/friends/list` | - | `{ friends, incoming, outgoing }` |

### 13.5 Blocage
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| POST | `/api/block` | `{ username }` | `{ success }` |
| DELETE | `/api/block` | `{ username }` | `{ success }` |
| GET | `/api/block/list` | - | `{ blocked: [] }` |

### 13.6 Groupes
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| POST | `/api/groups/create` | `{ name, members[] }` | `201 { group }` |
| GET | `/api/groups/list` | - | `{ groups[] }` |
| GET | `/api/groups/[id]` | - | `{ group }` |
| PATCH | `/api/groups/[id]` | `{ name?, description?, settings? }` | `{ group }` |
| DELETE | `/api/groups/[id]` | - | `{ success }` |
| POST | `/api/groups/[id]/members` | `{ username }` | `{ group }` |
| DELETE | `/api/groups/[id]/members` | `{ username }` | `{ group }` |
| POST | `/api/groups/[id]/admins` | `{ username }` | `{ group }` |
| DELETE | `/api/groups/[id]/admins` | `{ username }` | `{ group }` |
| POST | `/api/groups/[id]/leave` | - | `{ success }` |

### 13.7 Chat
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| GET | `/api/chat/recent` | - | `{ chats: RecentChat[] }` |
| POST | `/api/chat/pin` | `{ roomId }` | `{ success }` |
| DELETE | `/api/chat/pin` | `{ roomId }` | `{ success }` |
| POST | `/api/chat/mute` | `{ roomId }` | `{ success }` |
| DELETE | `/api/chat/mute` | `{ roomId }` | `{ success }` |

### 13.8 Upload
| Methode | Endpoint | Body | Reponse |
|---------|----------|------|---------|
| POST | `/api/upload` | `FormData (files)` | `{ files: [{name, url, type, size}] }` |

---

## 14. Variables d'Environnement

| Variable | Valeur par defaut | Description |
|----------|-------------------|-------------|
| `NEXTAUTH_SECRET` | *(requis)* | Secret pour chiffrer les JWT |
| `NEXTAUTH_URL` | `http://localhost:3001` | URL de l'application |
| `MONGODB_URI` | `mongodb://localhost:27017/relaychat` | URI de connexion MongoDB |
| `REDIS_URL` | `redis://localhost:6379` | URI de connexion Redis |
| `PORT` | `3001` | Port du serveur Node.js |

---

## 15. Installation et Lancement

### Prerequis
- **Node.js** >= 18
- **Docker Desktop** (pour Redis + MongoDB)

### Commandes
```bash
# 1. Cloner le projet
git clone <repo-url>
cd messagerie-instantanee

# 2. Installer les dependances
npm install

# 3. Lancer les services (Redis + MongoDB)
docker run -d -p 6379:6379 --name redis redis
docker run -d -p 27017:27017 --name mongodb mongo

# 4. Verifier que .env existe
# (deja inclus avec les valeurs par defaut)

# 5. Lancer en mode developpement (2 instances)
npm run dev

# L'app est disponible sur :
# Instance 1 : http://localhost:3001
# Instance 2 : http://localhost:3002
```

### Scripts npm
| Script | Commande | Description |
|--------|----------|-------------|
| `dev` | `concurrently "PORT=3001 node server.js" "PORT=3002 node server.js"` | Lance 2 instances |
| `dev:single` | `node server.js` | Lance 1 instance |
| `build` | `next build` | Build production |

---

## 16. Dependances

### Production (13 packages)
| Package | Version | Role |
|---------|---------|------|
| `next` | ^14.2 | Framework React full-stack |
| `react` / `react-dom` | ^18.3 | Librairie UI |
| `next-auth` | ^4.24 | Authentification (JWT + Credentials) |
| `socket.io` / `socket.io-client` | ^4.8 | Communication temps reel |
| `mongoose` | ^8.23 | ODM MongoDB |
| `redis` | ^5.11 | Client Redis |
| `@socket.io/redis-adapter` | ^8.3 | Synchronisation multi-instances |
| `bcryptjs` | ^3.0 | Hashage mots de passe |
| `framer-motion` | ^12.38 | Animations UI |
| `lucide-react` | ^1.8 | Icones SVG |
| `zod` | ^4.3 | Validation de schemas |

### Developpement (7 packages)
| Package | Role |
|---------|------|
| `typescript` | Typage statique |
| `@types/react` | Types React |
| `@types/node` | Types Node.js |
| `@types/bcryptjs` | Types bcryptjs |
| `tailwindcss` | Utilitaires CSS |
| `autoprefixer` / `postcss` | PostCSS |
| `concurrently` | Lancer plusieurs processus |
| `cross-env` | Variables env cross-platform |
