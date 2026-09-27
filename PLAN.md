# 📌 MagicURL - Structure du Projet (Express Generator)

# J'ai demandé a Mistral de faire un résumé du coeur du projet pour facilité la compréhension d'express, mais c'est pas bien compliqué.

Ce document explique l'organisation du projet et le rôle de chaque fichier/dossier.

---

## 🏗️ Structure Globale

```
MagicUrl/
├── PLAN.md                   # Ce fichier : guide de la structure
├── app.js                    # ⭐ Configuration centrale de l'application Express
├── bin/
│   └── www                   # ⭐ Point d'entrée : lance le serveur HTTP (équivalent de server.js)
├── public/                   # ⭐ Fichiers statiques (accessibles directement via URL)
│   ├── images/              # Images (ex: /images/logo.png → http://localhost:3000/images/logo.png)
│   ├── javascripts/         # JS côté client (ex: /javascripts/script.js)
│   │   └── (ton code JS ici)
│   └── stylesheets/         # ⭐ CSS (ex: /stylesheets/style.css → http://localhost:3000/stylesheets/style.css)
│       └── style.css        # ⭐ **Ton CSS natif va ici**
├── routes/                   # ⭐ Routeurs : définissent les URLs et appellent les contrôleurs
│   ├── index.js             # Routes pour la page d'accueil (/)
│   └── users.js             # Routes pour /users (exemple par défaut, à supprimer si inutiles)
├── views/                    # ⭐ Vues (templates) - **À remplacer par du HTML natif ou EJS**
│   ├── error.jade           # Page d'erreur 404/500 (à supprimer si tu utilises du HTML natif)
│   ├── index.jade           # Page d'accueil (à remplacer par index.html ou index.ejs)
│   └── layout.jade          # Layout principal (à supprimer si tu utilises du HTML natif)
├── package.json              # Dépendances npm et scripts
├── package-lock.json         # Verrouillage des versions des dépendances
└── node_modules/             # Dépendances npm (généré par `npm install`)
```

---

## 🔍 Détail des Fichiers Clés

### 1. **`bin/www`** (Point d'entrée)
- **Rôle** : Démarre le serveur HTTP et écoute sur le port 3000.
- **Port** : Défini ligne 15 : `var port = normalizePort(process.env.PORT || '3000');`
- **Comment le modifier** :
  - Pour changer le port par défaut : modifie `'3000'` en `'8080'` (par exemple).
  - Pour utiliser une variable d'environnement : lance avec `PORT=8080 npm start`.

---

### 2. **`app.js`** (Configuration Express)
- **Rôle** : Configure l'application Express (middleware, routes, moteur de templates).

| Ligne | Code | Rôle |
|-------|------|------|
| 11-12 | `app.set('views', ...)` | Définit le dossier des vues (`views/`) |
| 13 | `app.set('view engine', 'jade')` | **⚠️ À MODIFIER : Remplace par `app.set('view engine', 'ejs')` ou supprime pour du HTML natif** |
| 15 | `app.use(logger('dev'))` | Logs les requêtes dans la console (optionnel, peut être supprimé) |
| 16 | `app.use(express.json())` | Parse le JSON des requêtes POST (nécessaire pour les APIs) |
| 17 | `app.use(express.urlencoded({ extended: false }))` | **⭐ IMPORTANT : Parse les formulaires HTML (nécessaire pour `<form method="POST">`)** |
| 18 | `app.use(cookieParser())` | Parse les cookies (optionnel, peut être supprimé si tu n'utilises pas de cookies) |
| 19 | `app.use(express.static(...))` | **⭐ Sert les fichiers statiques (CSS, JS, images) depuis `public/`** |
| 21-22 | `app.use('/', indexRouter)` | Monte le routeur `index.js` sur `/` |
| 23 | `app.use('/users', usersRouter)` | Monte le routeur `users.js` sur `/users` (peut être supprimé si inutilisé) |
| 26-29 | Middleware 404 | Gère les pages non trouvées |
| 31-38 | Middleware d'erreur | Affiche les erreurs (500, etc.) |

---

### 3. **`public/`** (Fichiers statiques)
- **Rôle** : Tous les fichiers ici sont **accessibles directement via URL**. 
  - `public/style.css` → `http://localhost:3000/stylesheets/style.css`
  - `public/javascripts/app.js` → `http://localhost:3000/javascripts/app.js`
  - `public/images/logo.png` → `http://localhost:3000/images/logo.png`

- **⭐ Où mettre ton HTML/CSS natif ?**
  - **Pour du HTML statique** (sans variables dynamiques) : Place tes fichiers `.html` ici (ex: `public/index.html`).
  - **Pour du CSS** : Place tes fichiers `.css` dans `public/stylesheets/`.
  - **Pour du JS** : Place tes fichiers `.js` dans `public/javascripts/`.

---

### 4. **`routes/`** (Routeurs)
- **Rôle** : Chaque fichier définit des **routes** (URLs) et appelle le code associé.
- **Exemple** (`routes/index.js`) :
  ```javascript
  router.get('/', (req, res) => { ... }) // → http://localhost:3000/
  ```
- **Comment ajouter une route** :
  1. Crée un nouveau fichier dans `routes/` (ex: `routes/url.js`).
  2. Importe-le dans `app.js` :
     ```javascript
     const urlRouter = require('./routes/url');
     app.use('/', urlRouter); // Routes dans url.js seront accessibles via /
     ```

---

### 5. **`views/`** (Vues - À adapter)
- **Problème** : Par défaut, `express-generator` utilise **Jade** (ancien nom de Pug), un moteur de templates avec une syntaxe minimaliste (ex: `h1= title`).
- **Solutions** :
  - **Option 1 (HTML statique)** : Désactive le moteur de templates et utilise des fichiers `.html` dans `public/`.
  - **Option 2 (EJS dynamique)** : Remplace Jade par EJS (syntaxe proche de Blade/HTML).

---

## 🎯 Où Trouver/Placer les Éléments Intéressants ?

| Élément | Où le trouver/placer ? | Exemple d'utilisation |
|---------|-------------------------|----------------------|
| **Page d'accueil** | `routes/index.js` ou `public/index.html` | `router.get('/', ...)` ou `<a href="/">` |
| **CSS natif** | `public/stylesheets/style.css` | `<link href="/stylesheets/style.css" rel="stylesheet">` |
| **JavaScript client** | `public/javascripts/app.js` | `<script src="/javascripts/app.js"></script>` |
| **Images** | `public/images/photo.jpg` | `<img src="/images/photo.jpg">` |
| **Logique métier** | `routes/` ou nouveaux dossiers (`controllers/`, `models/`) | Voir section MVC ci-dessous |
| **Configuration BD** | À ajouter dans `app.js` ou un fichier `db.js` | Ex: `const db = new Database('urls.db')` |
| **Variables dynamiques** | Utilise **EJS** dans `views/` ou `res.send()` dans les routes | `<%= title %>` (EJS) ou `res.send(HTML)` |

---

## 🛠️ Recommandations pour Ton Projet (Raccourcisseur d'URL)

### 1. Structure MVC Simplifiée (à ajouter si besoin)
Si tu veux une approche MVC propre mais légère :
```
MagicUrl/
├── models/              # ⭐ Logique BD (User.js, Url.js)
│   ├── User.js          # Gère les utilisateurs (requêtes SQL)
│   └── Url.js           # Gère les URLs raccourcies
├── controllers/         # ⭐ Logique métier (traitement des requêtes)
│   ├── authController.js  # Login/Register
│   └── urlController.js   # Réduction/redirection des URLs
└── routes/              # ⭐ Déjà présent (organise les routes ici)
```

### 2. Fichiers à Modifier/Supprimer
- **Supprime** : `views/*.jade` (remplace par `.html` ou `.ejs`).
- **Modifie** : `app.js` (ligne 13 pour changer le moteur de templates).

---

## 📝 Exemples Pratiques

### Exemple 1 : Ajouter une nouvelle page (HTML statique)
1. **Crée `public/shorten.html`** :
   ```html
   <!DOCTYPE html>
   <html>
   <head>
     <title>Raccourcir une URL</title>
     <link rel="stylesheet" href="/stylesheets/style.css">
   </head>
   <body>
     <h1>Raccourcir une URL</h1>
     <form action="/shorten" method="POST">
       <input type="url" name="originalUrl" placeholder="https://exemple.com/long-url" required>
       <button type="submit">Raccourcir</button>
     </form>
     <script src="/javascripts/app.js"></script>
   </body>
   </html>
   ```

2. **Modifie `routes/index.js`** :
   ```javascript
   const express = require('express');
   const router = express.Router();
   const path = require('path');

   router.get('/', (req, res) => {
     res.sendFile(path.join(__dirname, '../public/index.html'));
   });

   router.get('/shorten', (req, res) => {
     res.sendFile(path.join(__dirname, '../public/shorten.html'));
   });

   module.exports = router;
   ```

---

### Exemple 2 : Utiliser EJS (pour des variables dynamiques)
1. **Installe EJS** :
   ```bash
   npm install ejs
   ```

2. **Modifie `app.js`** (ligne 13) :
   ```javascript
   app.set('view engine', 'ejs'); // Remplace 'jade' par 'ejs'
   ```

3. **Crée `views/index.ejs`** :
   ```html
   <!DOCTYPE html>
   <html>
   <head>
     <title><%= title %></title>
     <link rel="stylesheet" href="/stylesheets/style.css">
   </head>
   <body>
     <h1>Bienvenue <%= user ? user.username : 'Visiteur' %>!</h1>
     <form action="/shorten" method="POST">
       <input type="url" name="originalUrl" placeholder="Collez votre URL ici" required>
       <button>Raccourcir</button>
     </form>
     <% if (shortUrl) { %>
       <p>URL raccourcie: <a href="<%= shortUrl %>"><%= shortUrl %></a></p>
     <% } %>
   </body>
   </html>
   ```

4. **Modifie `routes/index.js`** :
   ```javascript
   router.get('/', (req, res) => {
     res.render('index', {
       title: 'MagicURL',
       user: req.session.user,
       shortUrl: req.session.shortUrl
     });
   });
   ```

---

## 🚀 Commandes Utiles

| Commande | Description |
|----------|-------------|
| `npm start` | Démarre le serveur (via `bin/www`) |
| `npm install` | Installe les dépendances |
| `npm install -g nodemon` | Installe nodemon globalement |
| `nodemon bin/www` | Redémarre automatiquement le serveur après modification |
| `PORT=8080 npm start` | Démarre le serveur sur le port 8080 |

---

## 📌 Résumé des Actions à Faire pour Ton Projet

1. **Pour du HTML/CSS natif (statique)** :
   - Supprime ou commente `app.set('view engine', 'jade')` dans `app.js`.
   - Place tes fichiers `.html` dans `public/`.
   - Modifie les routes pour utiliser `res.sendFile(path.join(__dirname, '../public/nom_fichier.html'))`.
   - Place ton CSS dans `public/stylesheets/`.

2. **Pour du HTML dynamique (variables, conditions)** :
   - Installe EJS : `npm install ejs`.
   - Remplace `app.set('view engine', 'jade')` par `app.set('view engine', 'ejs')`.
   - Renomme `views/*.jade` en `views/*.ejs`.
   - Écris du HTML normal avec `<%= variable %>` pour afficher des valeurs.

3. **Organisation recommandée** :
   - Garde `routes/` pour les routes.
   - Ajoute `models/` et `controllers/` si tu veux une approche MVC propre.
   - Utilise `public/` pour tous tes fichiers statiques (CSS, JS, images).

---

## 💡 Conseils pour Ton Projet (Raccourcisseur d'URL)

- **Pour la base de données** : Utilise **SQLite** (léger, pas de serveur requis) ou **MongoDB** (si tu préfères NoSQL).
  - Exemple avec SQLite : `npm install better-sqlite3`.
  - Exemple avec MongoDB : `npm install mongoose`.

- **Pour l'authentification** : Utilise **express-session** (déjà installé) + **bcrypt** pour hacher les mots de passe.
  - Exemple : `npm install bcrypt express-session`.

- **Pour la génération des URLs courtes** : Utilise `crypto.randomBytes(4).toString('base64url')` pour créer des codes uniques.

---

*Dernière mise à jour : 27/09/2026*
