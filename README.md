# Radio Face B

### Web radio musicale indépendante

Site officiel de **Radio Face B**, une radio en ligne indépendante proposant une programmation musicale et des mixtapes accessibles depuis ordinateur, tablette et mobile.

Ce projet personnel couvre l'ensemble du développement d'une application web : conception de l'interface, développement frontend et backend, gestion des données, intégration de services externes, sécurisation de l'API et déploiement avec Docker.

**Site en production :** [https://radiofaceb.org](https://radiofaceb.org)

---

## Présentation du projet

Radio Face B est une plateforme web conçue autour de l'identité musicale de la radio.

L'application propose une expérience d'écoute et de découverte musicale, avec un lecteur audio, une grille des programmes, un historique des titres diffusés et un catalogue de mixtapes.

Elle intègre également un espace d'administration permettant de gérer les contenus musicaux et les genres, ainsi que plusieurs fonctionnalités destinées aux visiteurs : newsletter et formulaire de contact.

Le développement comprend aussi la mise en place d'une Progressive Web App (PWA), d'une API REST et d'une infrastructure basée sur Docker et Nginx.

## Fonctionnalités

### Espace public

- **Écoute en direct** : lecteur audio intégré pour accéder au flux de la radio.
- **Lecture persistante** : gestion centralisée de l'état audio lors de la navigation.
- **Mixtapes** : catalogue de mixtapes organisé par genres musicaux.
- **Lecteurs externes** : intégration des plateformes Mixcloud et Hearthis.
- **Grille des programmes** : consultation de la programmation de la radio.
- **Historique musical** : consultation des titres diffusés.
- **Pages éditoriales** : présentation de la radio et informations pratiques pour l'écoute.
- **Newsletter** : formulaire d'inscription avec validation du consentement.
- **Contact** : formulaire de contact avec validation des données.
- **Responsive design** : interface adaptée aux différents formats d'écran.
- **PWA** : application web progressive pouvant être installée sur les appareils compatibles.

### Back-office d'administration

Un espace d'administration sécurisé permet de gérer les contenus de la plateforme.

- Tableau de bord avec statistiques.
- Création, modification et suppression des mixtapes.
- Gestion des genres musicaux.
- Gestion des informations et contenus associés aux mixtapes.
- Éditeur de contenu HTML basé sur Tiptap.
- Gestion des pochettes et des fichiers via Cloudinary.
- Authentification administrateur avec JWT.

## Stack technique

### Frontend

| Technologie     | Utilisation                        |
| --------------- | ---------------------------------- |
| React 19        | Bibliothèque d'interface           |
| TypeScript      | Typage statique                    |
| Vite            | Outil de développement et de build |
| Material UI     | Composants d'interface             |
| React Router    | Navigation                         |
| React Hook Form | Gestion des formulaires            |
| Zod             | Validation des données             |
| Tiptap          | Éditeur de contenu                 |
| Vite PWA        | Fonctionnalités PWA                |

### Backend

| Technologie        | Utilisation                      |
| ------------------ | -------------------------------- |
| Node.js 22         | Environnement serveur            |
| Express 5          | API REST                         |
| Helmet             | Protection des en-têtes HTTP     |
| MySQL 8            | Base de données                  |
| mysql2             | Connexion à MySQL                |
| JWT                | Authentification                 |
| bcrypt             | Hachage des mots de passe        |
| Zod                | Validation des données           |
| express-rate-limit | Limitation des requêtes          |
| Multer             | Gestion des fichiers téléversés  |
| sanitize-html      | Nettoyage du contenu HTML        |
| Cloudinary         | Stockage et diffusion des médias |
| Nodemailer         | Envoi des e-mails                |

### Infrastructure et outils

- **Docker / Docker Compose** : conteneurisation des services.
- **Nginx** : reverse proxy et serveur de fichiers frontend.
- **Git / GitHub** : gestion du code source.
- **GitHub Actions** : intégration continue (CI).
- **ESLint** : analyse statique du code.
- **Prettier** : formatage du code.
- **Figma / Photoshop** : conception graphique et préparation des visuels.

## Architecture

L'application repose sur une architecture séparant le frontend, le backend et la base de données.

```mermaid
flowchart TD
    A[Visiteur / Administrateur] --> B[Nginx reverse proxy]
    B --> C[Frontend React / TypeScript]
    B --> D[API REST Express]
    D --> E[(MySQL)]
    D --> F[Cloudinary]
    D --> G[Service SMTP]
    C --> H[Flux audio radio]
    C --> I[Lecteurs Mixcloud / Hearthis]
```

Le reverse proxy Nginx est utilisé dans l'environnement Docker local pour centraliser l'accès au frontend et à l'API.

En production, le reverse proxy est administré séparément sur le VPS. Sa configuration, ses certificats et ses paramètres spécifiques ne sont pas inclus dans le dépôt.

### Organisation du dépôt

```text
radioFaceB_project/
│
├── client/                 # Application React / TypeScript
│   ├── src/
│   │   ├── admin/          # Back-office
│   │   ├── components/     # Composants de l'interface
│   │   ├── context/        # Contextes et gestion d'état
│   │   ├── hooks/          # Hooks personnalisés
│   │   ├── pages/          # Pages publiques
│   │   ├── schemas/        # Schémas de validation
│   │   └── ...
│   └── Dockerfile
│
├── server/                 # API Node.js / Express
│   ├── db/                 # Connexion et scripts SQL
│   ├── scripts/            # Scripts d'administration
│   ├── src/
│   │   ├── controller/
│   │   ├── middleware/
│   │   ├── model/
│   │   ├── routes/
│   │   ├── validation/
│   │   └── utils/
│   └── Dockerfile
│
├── proxy/                  # Configuration Nginx du reverse proxy local
├── .github/
│   └── workflows/          # GitHub Actions
│
└── docker-compose.example.yml
```

## Modèle de données

La base MySQL repose sur trois tables principales :

- **genre** : catégories musicales et couleurs associées.
- **mixtape** : informations des mixtapes, plateforme d'hébergement, présentation, tracklist, statut de publication et genre associé.
- **user** : comptes utilisateurs et rôles administrateurs.

Le dépôt comprend également :

- `server/db/schema.sql` : création de la structure de la base de données.
- `server/db/seed.sql` : insertion des neuf genres musicaux initiaux.

Le script de seed ne crée pas de compte administrateur. Celui-ci doit être créé séparément à l'aide du script dédié `create-admin`.

## Choix techniques et sécurité

Plusieurs aspects ont fait l'objet d'une attention particulière durant le développement.

### Organisation du code

- Séparation des responsabilités entre routes, contrôleurs, modèles, middlewares et validations côté backend.
- Séparation des espaces public et administrateur côté frontend.
- Centralisation de la gestion audio avec React Context.
- Réutilisation de composants et de hooks personnalisés.

### Sécurité de l'application

- Authentification administrateur basée sur JWT.
- Hachage des mots de passe avec bcrypt.
- Protection des en-têtes HTTP avec Helmet.
- Limitation des tentatives de connexion et des requêtes sensibles.
- Validation des données côté frontend et backend avec Zod.
- Nettoyage du contenu HTML avec `sanitize-html` pour limiter les risques XSS.
- Protection des formulaires publics contre les robots grâce à un champ honeypot.
- Vérification des données transmises lors des téléversements.
- Configuration explicite du proxy de confiance côté backend.
- Gestion des erreurs avec des réponses adaptées aux clients de l'API.

L'API et le frontend utilisent la même origine en production grâce au reverse proxy Nginx. CORS n'est donc pas nécessaire dans l'architecture actuelle. En développement local, le serveur Vite relaie les requêtes API vers le backend grâce à un proxy configuré dans `vite.config.ts`.

### Médias et services externes

- Cloudinary pour l'hébergement des médias.
- Intégration des lecteurs Mixcloud et Hearthis.
- Nodemailer pour le traitement des messages de contact et des inscriptions à la newsletter.

## Intégration continue

Le projet dispose d'un workflow GitHub Actions déclenché lors des pushes sur les branches `main` et `dev`, ainsi que lors des pull requests.

Les deux jobs utilisent Node.js 22 et contrôlent séparément le frontend et le backend.

**Frontend**

- Installation des dépendances avec `npm ci`.
- Analyse statique avec ESLint.
- Vérification TypeScript et compilation de production avec `npm run build`.

**Backend**

- Installation des dépendances avec `npm ci`.
- Analyse statique avec ESLint.
- Vérification du formatage avec Prettier.
- Exécution des tests automatisés avec le test runner natif de Node.js.
- Vérification du chargement de l'application Express.

La CI permet de contrôler automatiquement la qualité du code, les tests backend et la compilation frontend avant l'intégration des modifications.

## Installation et environnement de développement

### Prérequis

- Node.js 22 ou version compatible.
- npm.
- MySQL 8 pour une installation locale sans Docker.
- Docker et Docker Compose pour le lancement conteneurisé.

### Configuration des variables d'environnement

Des fichiers d'exemple sont fournis pour préparer la configuration locale :

- `client/.env.example`
- `server/.env.example`
- `docker-compose.example.yml`

Ils doivent être copiés vers les fichiers de configuration locaux correspondants, puis complétés avec les paramètres de l'environnement utilisé.

Les fichiers réels contenant des identifiants, clés API ou secrets ne doivent jamais être ajoutés au dépôt.

Les variables frontend préfixées par `VITE_` sont intégrées au bundle lors de la compilation et peuvent être accessibles dans le navigateur. Elles sont réservées aux paramètres publics (URL de l'API, URL du site, configuration Cloudinary publique). Aucun secret ne doit y être placé.

### Lancement avec Docker

Le fichier `docker-compose.example.yml` décrit un environnement local composé de quatre services :

- **Nginx** : reverse proxy local, point d'entrée de l'application.
- **Frontend** : application React compilée et servie par Nginx.
- **Backend** : API Express.
- **MySQL** : base de données.

Le reverse proxy utilise `proxy/nginx.conf`. Il distribue les requêtes vers le frontend et transmet les requêtes `/api/` au backend.

Le fichier Compose est un exemple : il ne contient pas les secrets et ne remplace pas la configuration privée utilisée en production.

#### 1. Préparer les fichiers de configuration

Depuis la racine du dépôt :

```bash
cp docker-compose.example.yml docker-compose.yml
cp client/.env.example client/.env.production
cp server/.env.example server/.env.docker
```

Créer également un fichier `.env` à la racine du dépôt pour les variables utilisées par Docker Compose :

```dotenv
MYSQL_ROOT_PASSWORD=mot_de_passe_local
MYSQL_DATABASE=radiofaceb
```

Compléter `server/.env.docker` avec les paramètres adaptés à l'environnement Docker. En particulier, le serveur MySQL est joignable depuis le backend sous le nom de service `mysql` et utilise le port interne `3306`.

Exemple de paramètres de connexion :

```dotenv
DB_HOST=mysql
DB_PORT=3306
DB_USER=root
DB_PASSWORD=mot_de_passe_local
DB_NAME=radiofaceb
PORT=5000
```

Compléter également les variables JWT, Cloudinary et SMTP nécessaires au fonctionnement des fonctionnalités concernées.

La variable `TRUST_PROXY` doit correspondre à la configuration du proxy de confiance de cet environnement. Ne pas utiliser `TRUST_PROXY=true` : cette valeur est volontairement refusée par le backend.

Compléter `client/.env.production` avec les variables frontend publiques :

- `VITE_API_URL`
- `VITE_CLOUDINARY_BASE_URL`
- `VITE_CLOUDINARY_CLOUD_NAME`
- `VITE_SITE_URL`

Pour cet environnement local, l'URL de l'API doit correspondre à l'adresse accessible depuis le navigateur et à la route `/api/` exposée par le reverse proxy.

#### 2. Démarrer MySQL

Démarrer d'abord le service de base de données :

```bash
docker compose up -d mysql
```

Le fichier Compose ne monte pas automatiquement les scripts SQL dans le répertoire d'initialisation de MySQL. La structure et les données initiales doivent donc être importées manuellement.

#### 3. Initialiser la base de données

Créer les tables :

```bash
docker compose exec -T mysql sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < server/db/schema.sql
```

Insérer les neuf genres initiaux :

```bash
docker compose exec -T mysql sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < server/db/seed.sql
```

Ces scripts doivent être exécutés sur une base vierge. Ils ne constituent pas une procédure de migration pour une base déjà utilisée.

#### 4. Construire et démarrer l'application

Une fois MySQL initialisé :

```bash
docker compose up --build -d
```

Le service backend dépend du démarrage du conteneur MySQL, mais `depends_on` ne garantit pas à lui seul que la base soit déjà prête à accepter les connexions. Si le backend démarre trop tôt, consulter ses logs et le redémarrer une fois MySQL disponible :

```bash
docker compose logs backend
docker compose restart backend
```

#### 5. Créer le compte administrateur

Une fois la base initialisée et le backend opérationnel :

```bash
docker compose exec backend npm run create-admin
```

Le script demande :

- le nom du compte administrateur ;
- un mot de passe d'au moins 12 caractères, saisi sans affichage dans le terminal.

Le mot de passe est haché avec bcrypt avant son enregistrement. Le script crée le compte avec le rôle administrateur. Si un compte portant déjà ce nom existe, son mot de passe et son rôle administrateur sont mis à jour.

Ne pas exécuter ce script avec un nom de compte existant sans vouloir explicitement réinitialiser son mot de passe.

#### 6. Accéder à l'application

- `http://localhost` : accès via le reverse proxy Nginx.
- `http://localhost:8080` : accès direct au frontend.
- `http://localhost:5000` : accès direct au backend.
- `localhost:3307` : accès à MySQL depuis la machine hôte.

Les ports exposés sont ceux définis dans le fichier Compose d'exemple.

### Développement sans Docker

Le frontend et le backend disposent chacun de leur propre `package.json` et de leurs scripts de développement.

#### 1. Configurer MySQL

Installer et démarrer MySQL 8, créer une base de données et préparer un utilisateur disposant des droits nécessaires.

Importer la structure et les données initiales :

```bash
mysql -u utilisateur -p nom_de_la_base < server/db/schema.sql
mysql -u utilisateur -p nom_de_la_base < server/db/seed.sql
```

#### 2. Configurer le backend

Depuis la racine du dépôt :

```bash
cp server/.env.example server/.env
```

Renseigner les paramètres de connexion MySQL ainsi que les variables nécessaires à l'application dans `server/.env`.

Installer les dépendances et lancer l'API :

```bash
cd server
npm ci
npm run dev
```

#### 3. Créer le compte administrateur

Dans un autre terminal, depuis le dossier `server` :

```bash
npm run create-admin
```

Le script demande le nom du compte et son mot de passe. Il impose un mot de passe d'au moins 12 caractères et stocke uniquement son hash bcrypt.

#### 4. Configurer et lancer le frontend

Depuis la racine du dépôt :

```bash
cp client/.env.example client/.env
cd client
npm ci
npm run dev
```

Compléter les variables frontend avec les URL et paramètres publics correspondant à l'environnement local.

Le serveur de développement Vite est configuré pour transférer automatiquement les requêtes commençant par `/api` vers `http://localhost:5000`.

Le backend doit donc être démarré sur ce port. Ce proxy permet au navigateur d'utiliser une origine unique pour le frontend et l'API en développement, sans configuration CORS côté backend.

Une base MySQL configurée et les variables d'environnement correspondantes sont nécessaires au fonctionnement des fonctionnalités dépendantes de l'API.

### Tests et vérifications

#### Backend

Le backend dispose d'une suite de tests automatisés basée sur le test runner natif de Node.js.

La suite comprend actuellement **103 tests répartis dans 23 suites**, couvrant notamment :

- La validation des identifiants et l'authentification administrateur, y compris les erreurs SQL et bcrypt.
- Les statistiques administrateur.
- Les middlewares d'authentification JWT et les privilèges administrateur.
- Les opérations CRUD sur les genres et les mixtapes.
- La validation des données et la gestion des doublons de titres et de slugs.
- Le nettoyage du contenu HTML et la prévention des injections XSS.
- La configuration et le comportement du proxy de confiance Express.
- Les formulaires de contact et d'inscription à la newsletter, notamment leur validation, le honeypot et la gestion des erreurs SMTP.
- Le téléversement des couvertures vers Cloudinary et la gestion des erreurs associées.
- La protection de la couverture par défaut lors des suppressions sur Cloudinary.

Le contrôleur des mixtapes atteint notamment **100 % de couverture des lignes et des fonctions, et 98,41 % de couverture des branches**.

Exécution des tests et vérifications :

```bash
cd server
npm test
npm run lint
npm run format:check
```

#### Frontend

Le frontend ne dispose pas encore d'une suite de tests unitaires dédiée.

Les vérifications automatisées portent actuellement sur :

- L'analyse statique du code avec ESLint.
- La vérification des types TypeScript.
- La compilation de production avec Vite.

Commandes :

```bash
cd client
npm run lint
npm run build
```

Les tests backend et les contrôles frontend sont exécutés automatiquement dans le workflow GitHub Actions.

## Environnements et déploiement

Les fichiers Compose et les configurations Nginx présents dans le dépôt décrivent l'environnement local d'exemple.

L'environnement de production utilise une configuration distincte, administrée directement sur le VPS. Les fichiers d'environnement de production, les secrets, les certificats et la configuration privée du reverse proxy ne sont pas versionnés.

Le dépôt ne fournit donc pas une copie de l'infrastructure de production : toute installation doit être configurée avec ses propres paramètres.

## Aperçu de l'application

### Accueil

![Radio Face B - Accueil](https://res.cloudinary.com/upynf7jw/image/upload/v1785537456/radioFaceB_01_ikknle.png)

### Lecteur étendu

![Radio Face B - Lecteur étendu](https://res.cloudinary.com/upynf7jw/image/upload/v1785537458/radioFaceB_02_t468i6.png)

### Derniers titres diffusés

![Radio Face B - Derniers titres diffusés](https://res.cloudinary.com/upynf7jw/image/upload/v1785537459/radioFaceB_03_htnwjm.png)

### Grille des programmes

![Radio Face B - Grille des programmes](https://res.cloudinary.com/upynf7jw/image/upload/v1785537465/radioFaceB_06_ba9ngd.png)

### Mixtapes

![Radio Face B - Mixtapes](https://res.cloudinary.com/upynf7jw/image/upload/v1785537461/radioFaceB_04_dr69ut.png)

![Radio Face B - Mixtape](https://res.cloudinary.com/upynf7jw/image/upload/v1785537463/radioFaceB_05_rmddgr.png)

### Pages et contenus

![Radio Face B - Interface](https://res.cloudinary.com/upynf7jw/image/upload/v1785537466/radioFaceB_07_z9djfj.png)

![Radio Face B - Interface](https://res.cloudinary.com/upynf7jw/image/upload/v1785537468/radioFaceB_08_mi4aiu.png)

![Radio Face B - Interface](https://res.cloudinary.com/upynf7jw/image/upload/v1785537470/radioFaceB_09_okp9dx.png)

---

## Auteur

**Julien Bonet**  
Développement web Full Stack JavaScript

Site professionnel : [julienbonet.fr](https://julienbonet.fr)

---

_Radio Face B — Projet personnel de conception et de développement web full stack._
