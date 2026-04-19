# Rapport de Projet : RelayChat

**Application de Messagerie Instantanee Distribuee**

---

**Realise par :** [Votre nom] & [Nom binome]
**Encadre par :** [Nom encadrant]
**Annee universitaire :** 2025-2026
**Filiere :** [Votre filiere]

---

<div style="page-break-after: always;"></div>

## Sommaire

1. Introduction Generale
2. Contexte et Problematique
3. Objectifs du Projet
4. Etude Technique et Choix Technologiques
5. Architecture du Systeme
6. Conception et Modelisation
7. Implementation et Technologies
8. Fonctionnalites Realisees
9. Tests et Validation
10. Conclusion et Perspectives

---

<div style="page-break-after: always;"></div>

## PAGE 1 — Introduction Generale

### 1.1 Presentation du projet

Dans un monde de plus en plus connecte, la communication instantanee est devenue un pilier essentiel aussi bien dans le cadre professionnel que personnel. Des applications comme **Slack**, **WhatsApp**, **Discord** ou **Microsoft Teams** ont transforme nos interactions quotidiennes en offrant des plateformes de messagerie riches, fluides et fiables.

Dans ce contexte, notre projet **RelayChat** a pour ambition de concevoir et developper une application de messagerie instantanee distribuee, moderne et professionnelle, integrant les fonctionnalites cles des outils de communication d'entreprise actuels.

### 1.2 Motivation

Le choix de ce projet repond a plusieurs motivations :
- **Apprentissage technique** : maitriser des technologies modernes full-stack (Next.js, Socket.IO, MongoDB, Redis)
- **Defis d'architecture** : gerer la communication temps reel, la synchronisation multi-instances et la persistance
- **Impact utilisateur** : creer une experience utilisateur (UX) professionnelle et esthetique
- **Projet complet** : couvrir l'ensemble du cycle de vie d'un logiciel (analyse, conception, implementation, tests)

### 1.3 Plan du rapport

Ce rapport presente en dix sections le deroulement complet de notre projet. Apres avoir defini le **contexte** et les **objectifs**, nous detaillerons les **choix technologiques**, l'**architecture** adoptee, la **conception** via des diagrammes UML, puis l'**implementation** concrete des fonctionnalites. Enfin, nous conclurons par une analyse critique et les **perspectives d'evolution**.

---

<div style="page-break-after: always;"></div>

## PAGE 2 — Contexte et Problematique

### 2.1 Contexte general

La pandemie COVID-19 a radicalement transforme les modes de travail, acceleration l'adoption massive des outils de communication a distance. Selon une etude de Gartner (2023), plus de 85% des entreprises utilisent au moins une plateforme de messagerie d'equipe, et ce chiffre continue de croitre.

Les utilisateurs attendent aujourd'hui des applications de messagerie :
- Une **communication instantanee** sans latence perceptible
- Une **experience utilisateur moderne** (design soigne, animations fluides)
- Des **fonctionnalites avancees** (edition, reactions, fichiers, mentions)
- Une **fiabilite** elevee avec persistance des messages
- Une **securite** renforcee (authentification, rate limiting)

### 2.2 Problematique

Comment concevoir une application de messagerie instantanee qui :

1. **Supporte plusieurs utilisateurs simultanes** en temps reel sans perte de messages ?
2. **Scale horizontalement** sur plusieurs serveurs tout en conservant la coherence des echanges ?
3. **Persiste l'historique** des conversations de maniere fiable et performante ?
4. **Offre une experience utilisateur** fluide, moderne et professionnelle ?
5. **Garantit la securite** des donnees et des communications ?

### 2.3 Etat de l'art

Nous avons analyse les principales solutions existantes sur le marche :

| Solution | Points forts | Limitations |
|----------|-------------|-------------|
| **Slack** | Ecosysteme riche, integrations | Payant, complexe pour petites equipes |
| **Discord** | Temps reel performant, voix/video | Oriente gaming, moins formel |
| **WhatsApp** | Mobile-first, chiffrement bout a bout | Pas de version desktop native |
| **Microsoft Teams** | Integration Office 365 | Lourd, necessite licence |

Notre projet s'inspire de ces references tout en visant une solution **open-source**, **legere** et **auto-hebergeable**.

---

<div style="page-break-after: always;"></div>

## PAGE 3 — Objectifs du Projet

### 3.1 Objectif general

Developper **RelayChat**, une application web de messagerie instantanee distribuee, offrant une experience professionnelle comparable aux solutions du marche tout en restant legere et auto-hebergeable.

### 3.2 Objectifs specifiques

#### Objectifs fonctionnels
| Objectif | Description |
|----------|-------------|
| **OF1** | Systeme d'authentification securise (inscription, connexion, mot de passe) |
| **OF2** | Messagerie temps reel avec canaux publics et messages prives (DM) |
| **OF3** | Edition et suppression de messages, reactions emoji |
| **OF4** | Partage de fichiers (images, documents) avec drag & drop |
| **OF5** | Systeme d'amis (demandes, acceptation, blocage) |
| **OF6** | Creation et gestion de groupes avec roles (admin, membre) |
| **OF7** | Notifications en temps reel (browser, badges, mentions) |
| **OF8** | Recherche avancee dans les messages |
| **OF9** | Indicateurs de lecture (sent, delivered, seen) |
| **OF10** | Gestion du statut utilisateur (online, away, busy) |

#### Objectifs techniques
| Objectif | Description |
|----------|-------------|
| **OT1** | Architecture distribuee multi-instances (haute disponibilite) |
| **OT2** | Synchronisation temps reel via WebSocket + Redis pub/sub |
| **OT3** | Persistance MongoDB avec indexation performante |
| **OT4** | Code typeage strict avec TypeScript |
| **OT5** | Design system moderne avec mode clair/sombre |
| **OT6** | Securite : JWT, bcrypt, rate limiting, sanitisation |

### 3.3 Contraintes

- **Techniques** : utiliser uniquement des technologies open-source et modernes
- **Temporelles** : projet realise sur un semestre academique
- **Humaines** : equipe de 2 personnes
- **Materielles** : deploiement local avec Docker pour les services externes

### 3.4 Livrables

1. Code source complet versionne sur **Git**
2. Documentation technique (ce rapport + ANALYSE_COMPLETE.md)
3. Application deployable en local avec `npm run dev`
4. Diagrammes UML (use case, classes, sequence)
5. Demonstration fonctionnelle

---

<div style="page-break-after: always;"></div>

## PAGE 4 — Etude Technique et Choix Technologiques

### 4.1 Comparaison des frameworks frontend

| Framework | Avantages | Inconvenients | Choix |
|-----------|-----------|---------------|-------|
| **React pur** | Flexible, ecosysteme mature | Pas de routing/SSR natif | Non |
| **Vue.js** | Simple a apprendre | Communaute plus petite | Non |
| **Angular** | Tres structure | Verbeux, courbe d'apprentissage | Non |
| **Next.js** | SSR, API routes, App Router | - | **OUI** |

**Justification** : Next.js combine React avec le SSR, les API routes et un routing puissant, permettant de construire une application full-stack sans separer frontend et backend.

### 4.2 Choix du backend temps reel

| Technologie | Description | Decision |
|-------------|-------------|----------|
| **WebSocket pur** | Protocole bas niveau | Trop bas niveau |
| **Socket.IO** | WebSocket + fallback polling, salles, broadcast | **Retenu** |
| **Server-Sent Events** | Unidirectionnel serveur→client | Insuffisant |

**Socket.IO** offre une API haut niveau avec gestion native des salons (rooms), broadcasting, reconnexion automatique et fallback sur polling HTTP.

### 4.3 Choix de la base de donnees

| Base | Type | Avantages | Inconvenients |
|------|------|-----------|---------------|
| **PostgreSQL** | Relationnelle | ACID, SQL puissant | Schema rigide |
| **MongoDB** | NoSQL document | Schema flexible, scalable, JSON natif | Moins de contraintes |
| **Firebase** | Backend-as-a-Service | Tres rapide | Lock-in Google |

**MongoDB** a ete choisi pour sa flexibilite (messages avec structure variable), sa performance en lecture/ecriture, et son integration naturelle avec Node.js via Mongoose.

### 4.4 Choix du cache / synchronisation

**Probleme** : avec 2 instances serveur, comment synchroniser les evenements Socket.IO ?

**Solution : Redis pub/sub**
- Redis fait office de broker de messages entre les instances
- L'adaptateur `@socket.io/redis-adapter` gere automatiquement la propagation
- Un message emis par l'instance 1 est relaye via Redis aux clients de l'instance 2

### 4.5 Synthese de la stack

```
Frontend    : Next.js 14 + React 18 + TypeScript + Tailwind CSS
Temps reel  : Socket.IO 4.8
Base BDD    : MongoDB 8 + Mongoose ODM
Cache       : Redis 5 (pub/sub multi-instances)
Auth        : NextAuth.js + JWT + bcrypt
UI Lib      : Framer Motion (animations) + Lucide React (icons)
Deploiement : Docker (Redis + MongoDB containers)
```

---

<div style="page-break-after: always;"></div>

## PAGE 5 — Architecture du Systeme

### 5.1 Architecture globale

RelayChat adopte une architecture **client-serveur distribuee** en 3 couches :

```
┌─────────────────────────────────────────────────────┐
│           COUCHE PRESENTATION (Client)               │
│  React + Next.js + Socket.IO Client                  │
│  Navigateur Web (Desktop/Mobile)                     │
└───────────────────┬─────────────────────────────────┘
                    │ HTTPS + WebSocket
                    │
    ┌───────────────┴──────────────────┐
    │                                   │
┌───────────────┐           ┌───────────────┐
│  INSTANCE 1    │           │  INSTANCE 2    │
│  (port 3001)   │           │  (port 3002)   │
│                │           │                │
│  Next.js SSR   │           │  Next.js SSR   │
│  Socket.IO     │           │  Socket.IO     │
│  API REST      │           │  API REST      │
└───────┬────────┘           └───────┬────────┘
        │                            │
        └──────────────┬─────────────┘
                       │
          ┌────────────┴────────────┐
          │                         │
    ┌───────────┐           ┌───────────┐
    │   REDIS    │           │  MONGODB  │
    │  pub/sub   │           │ relaychat │
    └───────────┘           └───────────┘
    │ COUCHE DONNEES (Persistance) │
    └──────────────────────────────┘
```

### 5.2 Justification de l'architecture distribuee

| Avantage | Description |
|----------|-------------|
| **Haute disponibilite** | Si une instance tombe, l'autre continue a servir les utilisateurs |
| **Scalabilite horizontale** | Ajouter une 3e ou 4e instance pour gerer plus de charge |
| **Repartition de charge** | Les utilisateurs peuvent se connecter a n'importe quelle instance |
| **Demonstration peda** | Illustre les defis reels des architectures distribuees |

### 5.3 Flux de donnees

**Flux 1 — Envoi d'un message en temps reel :**
```
Alice (Instance 1) → server.js (Instance 1)
  → Message.create() → MongoDB
  → io.to(roomId).emit('message:receive', msg)
  → Redis pub/sub
  → server.js (Instance 2)
  → Bob (connecte a Instance 2) recoit le message
```

**Flux 2 — Persistance et historique :**
```
User rejoint un salon → Socket event 'room:join'
  → msgStore.getMessages(roomId)
  → MongoDB Message.find({roomId}).sort({timestamp: 1}).limit(200)
  → emit 'room:history' au client
  → Le client affiche les 200 derniers messages
```

### 5.4 Couches applicatives

| Couche | Composants | Role |
|--------|-----------|------|
| **Presentation** | Components React, CSS | Interface utilisateur |
| **Application** | Hooks, Contextes | Logique metier cote client |
| **Service** | API Routes, Socket.IO handlers | Logique metier cote serveur |
| **Acces donnees** | Mongoose models, lib/ | Abstraction base de donnees |
| **Persistance** | MongoDB, Redis | Stockage des donnees |

---

<div style="page-break-after: always;"></div>

## PAGE 6 — Conception et Modelisation

### 6.1 Diagramme de cas d'utilisation

```
                    ┌──────────────────┐
                    │   UTILISATEUR     │
                    │   (acteur)        │
                    └────────┬─────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌───────────┐      ┌──────────┐      ┌──────────────┐
    │ S'inscrire │     │ Envoyer  │     │ Gerer profil  │
    └───────────┘      │ message  │     │               │
          │            └──────────┘      └──────────────┘
    ┌───────────┐      ┌──────────┐      ┌──────────────┐
    │ Se connecter│    │ Editer   │     │ Ajouter ami   │
    └───────────┘      │ message  │     │               │
                       └──────────┘      └──────────────┘
                       ┌──────────┐      ┌──────────────┐
                       │ Reagir   │     │ Creer groupe  │
                       │ emoji    │     │               │
                       └──────────┘      └──────────────┘
                       ┌──────────┐      ┌──────────────┐
                       │ Partager │     │ Bloquer user  │
                       │ fichier  │     │               │
                       └──────────┘      └──────────────┘
```

### 6.2 Diagramme de classes (simplifie)

```
┌─────────────────────┐           ┌─────────────────────┐
│       User           │           │      Message         │
├─────────────────────┤           ├─────────────────────┤
│ - username: String   │           │ - id: String (UUID)  │
│ - email: String      │           │ - roomId: String     │
│ - passwordHash: Str  │ 1 ─── *  │ - text: String       │
│ - bio: String        │           │ - sender: String     │
│ - avatarColor: Str   │           │ - timestamp: Number  │
│ - status: enum       │           │ - status: enum       │
│ - lastSeen: Number   │           │ - reactions: Map     │
│ - createdAt: Number  │           │ - files: [File]      │
└─────────────────────┘           └─────────────────────┘
          │                                    │
          │ 1                               *  │
          │                                    │
┌─────────────────────┐           ┌─────────────────────┐
│   UserPreferences    │           │     ReadReceipt      │
├─────────────────────┤           ├─────────────────────┤
│ - username: String   │           │ - roomId: String     │
│ - pinnedChats: [Str] │           │ - username: String   │
│ - mutedChats: [Str]  │           │ - lastReadTs: Number │
│ - notifsEnabled: Bool│           │ - lastDeliveredTs: N │
└─────────────────────┘           └─────────────────────┘

┌─────────────────────┐           ┌─────────────────────┐
│       Group          │           │       Block          │
├─────────────────────┤           ├─────────────────────┤
│ - id: String         │           │ - blocker: String    │
│ - name: String       │           │ - blocked: String    │
│ - members: [String]  │           │ - timestamp: Number  │
│ - admins: [String]   │           └─────────────────────┘
│ - createdBy: String  │
│ - description: Str   │           ┌─────────────────────┐
│ - settings: Object   │           │    Friendship        │
└─────────────────────┘           ├─────────────────────┤
                                   │ - users: [Str, Str]  │
                                   │ - since: Number      │
                                   └─────────────────────┘
```

### 6.3 Diagramme de sequence — Envoi d'un message

```
Alice        Socket.IO       MongoDB         Redis       Socket.IO       Bob
(Client)     (Server 1)                                  (Server 2)    (Client)
  │             │               │              │            │            │
  │─message:send>│              │              │            │            │
  │             │─Message.save()>│             │            │            │
  │             │◄───────────────│             │            │            │
  │             │                              │            │            │
  │◄─receive────│                              │            │            │
  │             │─io.to(room).emit()──────────>│            │            │
  │             │                              │───────────>│            │
  │             │                              │            │─receive───>│
  │             │                              │            │            │
```

### 6.4 Diagramme de deploiement

```
┌─────────────────────────────────────────────────────┐
│              MACHINE DE DEVELOPPEMENT                │
│                                                      │
│   ┌───────────────┐       ┌───────────────┐        │
│   │  Node.js       │       │   Docker       │        │
│   │  Instance 1    │       │                │        │
│   │  port 3001     │       │  ┌──────────┐  │        │
│   └───────────────┘       │  │ Redis     │  │        │
│                            │  │ 6379      │  │        │
│   ┌───────────────┐       │  └──────────┘  │        │
│   │  Node.js       │       │                │        │
│   │  Instance 2    │       │  ┌──────────┐  │        │
│   │  port 3002     │       │  │ MongoDB   │  │        │
│   └───────────────┘       │  │ 27017     │  │        │
│                            │  └──────────┘  │        │
│                            └───────────────┘        │
└─────────────────────────────────────────────────────┘
```

---

<div style="page-break-after: always;"></div>

## PAGE 7 — Implementation et Technologies

### 7.1 Structure du projet

Le projet est organise en **76 fichiers source** repartis selon l'architecture suivante :

```
messagerie-instantanee/
├── server.js                    # Serveur Node.js + Socket.IO
├── lib/ (5 fichiers JS)         # Modules serveur CommonJS
├── src/
│   ├── app/ (21 pages/routes)   # Pages Next.js + API routes
│   ├── components/ (14 comp.)   # Composants React
│   ├── hooks/ (4 hooks)         # Hooks personnalises
│   ├── lib/ (8 modules)         # Utilitaires TypeScript
│   ├── models/ (8 schemas)      # Mongoose schemas
│   └── types/                   # Types TypeScript partages
├── public/uploads/              # Fichiers uploades
└── [.env, package.json, etc.]
```

### 7.2 Technologies et leurs roles

**Next.js (Framework full-stack)**
- App Router pour le routing
- API Routes pour les endpoints REST
- Server Components et Client Components
- Middleware pour l'authentification

**Socket.IO (Temps reel)**
- Connexion WebSocket avec fallback polling
- Salons (rooms) pour isoler les conversations
- Broadcasting efficace (io.to(roomId).emit())
- Redis adapter pour la synchronisation multi-instances

**MongoDB + Mongoose (Persistance)**
- 9 collections structurees
- Index composes pour les requetes frequentes
- Schemas avec validation
- Mongoose pour l'ODM TypeScript

**NextAuth.js (Authentification)**
- Strategy JWT avec cookies httpOnly
- Provider Credentials personnalise
- Sessions serveur via `getServerSession()`
- Protection automatique des API routes

### 7.3 Code representatif — Socket.IO server

```javascript
// server.js (extrait simplifie)
io.on('connection', async (socket) => {
  const username = socket.handshake.auth.username;
  onlineUsers.add(username);

  socket.on('message:send', async ({ roomId, text }) => {
    // Rate limiting
    if (!checkRateLimit(socket.id)) return;

    // Sanitisation
    const sanitized = sanitizeText(text);

    const msg = {
      id: crypto.randomUUID(),
      roomId, text: sanitized,
      sender: username,
      timestamp: Date.now(),
      status: 'sent',
    };

    // Persistance
    await msgStore.addMessage(msg);

    // Diffusion temps reel
    io.to(roomId).emit('message:receive', msg);
  });
});
```

### 7.4 Securite implementee

| Mesure | Implementation |
|--------|---------------|
| **Hashage MDP** | bcrypt 10 rounds |
| **Sessions** | JWT + cookies httpOnly |
| **Rate limiting** | 10 messages/5s par socket |
| **Sanitisation** | Strip HTML, max 2000 car |
| **Validation upload** | Whitelist MIME, 10MB max |
| **Auth API** | `getServerSession()` sur chaque route |
| **Ownership check** | Verification auteur pour edit/delete |

---

<div style="page-break-after: always;"></div>

## PAGE 8 — Fonctionnalites Realisees

### 8.1 Tableau recapitulatif des fonctionnalites

| # | Fonctionnalite | Technologies | Statut |
|---|----------------|-------------|--------|
| 1 | Inscription/Connexion | NextAuth, bcrypt | ✓ |
| 2 | Changement mot de passe | API REST, bcrypt | ✓ |
| 3 | Messagerie temps reel (canaux) | Socket.IO, MongoDB | ✓ |
| 4 | Messages prives (DM) | Socket.IO, format `dm:user1:user2` | ✓ |
| 5 | Edition de messages | Socket.IO events | ✓ |
| 6 | Suppression (soft delete) | Flag deleted dans schema | ✓ |
| 7 | Reactions emoji | Socket.IO, 24 emojis | ✓ |
| 8 | Indicateur de frappe | Debounced typing events | ✓ |
| 9 | @Mentions avec autocomplete | Parsing texte, SocketContext | ✓ |
| 10 | Upload fichiers (drag & drop) | FormData, multipart | ✓ |
| 11 | Images inline | MessageBubble.tsx | ✓ |
| 12 | Preview de liens | Regex URL detection | ✓ |
| 13 | Systeme d'amis | API REST, FriendRequest | ✓ |
| 14 | Groupes avec roles admin | Group model, permissions | ✓ |
| 15 | Blocage d'utilisateurs | Block collection | ✓ |
| 16 | Presence en temps reel | Socket.IO presence events | ✓ |
| 17 | Statut utilisateur (online/away/busy) | UserPreferences | ✓ |
| 18 | Last seen | User.lastSeen timestamp | ✓ |
| 19 | Accuses de lecture (✔ ✔✔ ✔✔bleu) | ReadReceipt + message.status | ✓ |
| 20 | Queue offline | OfflineQueue collection | ✓ |
| 21 | Notifications navigateur | Notification API | ✓ |
| 22 | Badges non-lus | unreadCounts state | ✓ |
| 23 | Recherche avancee (4 filtres) | SearchModal component | ✓ |
| 24 | Split screen | SplitPanel component | ✓ |
| 25 | Theme dark/light | CSS variables, Context | ✓ |
| 26 | Pin/Mute chats | UserPreferences | ✓ |
| 27 | Sidebar Pinned/Recent/Online | ChatListItem | ✓ |
| 28 | Profil utilisateur | Profile page | ✓ |
| 29 | Landing page SaaS | Features grid | ✓ |
| 30 | Settings (4 onglets) | Settings page | ✓ |

**Total : 30 fonctionnalites implementees et testees**

### 8.2 Captures d'ecran (a inserer)

*[Emplacements pour les captures d'ecran]*
- Landing page (dark mode)
- Interface de chat avec messages
- Sidebar avec Pinned/Recent/Online
- Modal de parametres de groupe
- Page de profil avec statut
- Settings avec changement de mot de passe

### 8.3 Quelques chiffres

- **76** fichiers source
- **~5 730** lignes de code
- **9** collections MongoDB
- **30** evenements Socket.IO
- **30+** endpoints REST
- **14** composants React reutilisables
- **4** hooks personnalises

---

<div style="page-break-after: always;"></div>

## PAGE 9 — Tests et Validation

### 9.1 Strategie de test

Nous avons adopte une approche de **tests manuels** systematiques couvrant les scenarios critiques, associee a une **verification statique** via TypeScript.

### 9.2 Tests fonctionnels

#### Tests d'authentification
| Scenario | Entree | Resultat attendu | Statut |
|----------|--------|------------------|--------|
| Inscription valide | username + email + password valides | Compte cree, redirect /login | ✓ |
| Email deja utilise | email existant | Erreur 409 | ✓ |
| Password trop court | < 6 caracteres | Erreur 400 | ✓ |
| Connexion valide | credentials corrects | Session JWT creee | ✓ |
| Connexion invalide | mauvais password | Erreur auth | ✓ |

#### Tests de messagerie
| Scenario | Verification | Statut |
|----------|-------------|--------|
| Envoi message dans canal | Message apparait chez tous les membres | ✓ |
| Envoi DM | Message persiste apres refresh | ✓ |
| Edition message | "(edited)" s'affiche, texte mis a jour | ✓ |
| Suppression | "Message deleted" affiche | ✓ |
| Reaction emoji | Badge emoji+count s'affiche | ✓ |
| Multi-instance | User sur 3001 recoit message de user sur 3002 | ✓ |

#### Tests de read receipts
| Scenario | Verification | Statut |
|----------|-------------|--------|
| Message envoye | ✔ gris apparait | ✓ |
| Destinataire online | ✔✔ gris | ✓ |
| Destinataire ouvre DM | ✔✔ bleu | ✓ |

### 9.3 Tests de securite

| Test | Methode | Resultat |
|------|---------|----------|
| Rate limiting | Envoyer 15 messages/5s | 10 passent, 5 rejetes |
| Sanitisation HTML | `<script>alert('XSS')</script>` | Balises supprimees |
| Password hash | Verifier DB | Hash bcrypt visible, pas de plain text |
| API sans auth | curl sans cookie | 401 Unauthorized |
| Edit message autrui | Client modifie via devtools | Refuse serveur |

### 9.4 Tests de persistance

| Test | Etape | Resultat |
|------|-------|----------|
| Redemarrage serveur | Envoyer 5 messages, kill node, relancer | Messages retrouvés |
| Reconnexion WebSocket | Deconnexion/reconnexion client | Historique re-charge automatiquement |
| Queue offline | User deconnecte, autre envoie DM, user revient | Message recu |

### 9.5 Limitations identifiees

- **Pas de tests automatises** (Jest/Vitest non configures)
- **Pas de chiffrement bout a bout** (messages lisibles cote serveur)
- **Pas de retention policy** (messages conserves indefiniment)
- **Pas de moderation** (pas d'outil anti-spam/harcelement)

---

<div style="page-break-after: always;"></div>

## PAGE 10 — Conclusion et Perspectives

### 10.1 Bilan du projet

Ce projet nous a permis de concevoir et developper **RelayChat**, une application de messagerie instantanee moderne et fonctionnelle, couvrant l'ensemble du cycle de developpement logiciel :

- **Analyse** : etude du contexte, benchmarking des solutions existantes
- **Conception** : modelisation UML, choix d'architecture distribuee
- **Implementation** : 30 fonctionnalites sur un projet full-stack TypeScript
- **Tests** : validation fonctionnelle manuelle systematique

### 10.2 Competences acquises

#### Techniques
- Maitrise du framework **Next.js 14** et de l'App Router
- Architecture **temps reel** avec Socket.IO
- Base de donnees **NoSQL** (MongoDB + Mongoose)
- **Synchronisation multi-instances** via Redis pub/sub
- **Authentification securisee** (JWT, bcrypt, NextAuth)
- **Design system** avec CSS Variables et Tailwind
- **Animations** avec Framer Motion
- **Typage strict** en TypeScript

#### Transversales
- **Gestion de projet** a deux (collaboration Git)
- **Lecture de documentation** technique
- **Resolution de problemes** complexes (race conditions, sync multi-instances)
- **Conception UX** orientee utilisateur

### 10.3 Difficultes rencontrees

| Difficulte | Solution apportee |
|------------|-------------------|
| Synchronisation entre 2 instances | Redis pub/sub via @socket.io/redis-adapter |
| Persistance des messages apres refresh | Migration fichiers JSON → MongoDB |
| URLs encodees dans les DM | `decodeURIComponent()` cote client |
| Conflits `.next` entre instances | `next.config.js` avec `distDir` dynamique |
| Messages `_id` MongoDB vs `id` UUID | Nettoyage via `cleanMsg()` helper |
| Read receipts temps reel | Evenement `message:status` avec batch update |

### 10.4 Perspectives d'evolution

#### Court terme (2-3 mois)
- **Tests automatises** : Jest + React Testing Library + Playwright E2E
- **CI/CD** : GitHub Actions pour lint + tests + build
- **Chiffrement E2E** : Signal Protocol pour les DMs
- **Mode mobile** : optimisations responsive + PWA

#### Moyen terme (6 mois)
- **Appels audio/video** : WebRTC pour conversations multimedia
- **Notifications push** : Firebase Cloud Messaging
- **Moderation** : detection spam, signalements
- **Internationalisation** : support multi-langues (next-intl)

#### Long terme
- **Application desktop** : Electron ou Tauri
- **Application mobile native** : React Native
- **Self-hosting simplifie** : Docker Compose complet + docs
- **Marketplace d'integrations** : API webhooks + bots

### 10.5 Conclusion personnelle

RelayChat nous a permis de realiser un projet **complet** et **fonctionnel**, combinant des technologies modernes et des fonctionnalites avancees. L'architecture distribuee avec Redis et la persistance MongoDB nous ont exposes aux problematiques reelles des systemes temps reel a grande echelle.

Le design professionnel inspire de Slack et la richesse fonctionnelle (30 fonctionnalites) en font une application **presentable** et **deployable**, ouvrant la voie a de nombreuses evolutions futures.

Ce projet a consolide notre maitrise du **developpement full-stack moderne** et renforce notre capacite a mener un projet ambitieux de bout en bout.

---

**Remerciements**

Nous tenons a remercier notre encadrant pour ses conseils precieux tout au long du projet, ainsi que notre etablissement pour les ressources mises a disposition.

---

**Bibliographie / References**

1. Documentation officielle Next.js — https://nextjs.org/docs
2. Documentation Socket.IO — https://socket.io/docs/v4
3. MongoDB Manual — https://www.mongodb.com/docs
4. Mongoose Documentation — https://mongoosejs.com
5. NextAuth.js Guide — https://next-auth.js.org
6. Framer Motion API — https://www.framer.com/motion
7. Gartner Report 2023 — Collaboration Tools Market

---

*Fin du rapport — 10 pages*
