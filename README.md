# 📚 Bibliothèque Municipale - Biblio-Ville

Application web frontend pour la bibliothèque municipale, permettant de rechercher et explorer des millions de livres via les APIs Open Library et Wikipedia.

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite)
![Tests](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest)

## 🎯 Fonctionnalités

- 🔍 **Recherche rapide** : Barre de recherche accessible sur toutes les pages avec suggestions en temps réel
- 🔎 **Recherche avancée** : Filtres multi-critères (titre, auteur, sujet, période, éditeur, langue)
- 📈 **Tendances** : Livres populaires du moment sur la page d'accueil
- 📰 **Activité récente** : Derniers changements de la base Open Library
- 📖 **Détail des livres** : Couverture, description, métadonnées, sujets, éditions
- 🌐 **Intégration Wikipedia** : Description et image depuis Wikipedia pour chaque livre
- ⭐ **Favoris** : Sauvegarde locale des livres préférés (persisté dans le navigateur)

## 📋 Prérequis

- [Node.js](https://nodejs.org/) version 18.0 ou supérieure
- npm (inclus avec Node.js)

## 🚀 Installation

```bash
# Cloner le projet
git clone <repository-url>
cd biblio-ville

# Installer les dépendances
npm install
```

## 💻 Lancement

### Mode développement

```bash
npm run dev
```

L'application sera accessible sur **http://localhost:5173**

### Build production

```bash
npm run build
npm run preview
```

## 🧪 Tests

```bash
# Lancer les tests en mode watch
npm run test

# Lancer les tests une seule fois
npm run test:run

# Linter
npm run lint
```

## 🏗️ Structure du projet

```
src/
├── components/          # Composants réutilisables
│   ├── BookCard/        # Carte de livre
│   ├── BookList/        # Grille de livres
│   ├── ErrorBoundary/   # Gestion des erreurs React
│   ├── Layout/          # Header, Footer, Layout
│   ├── Loader/          # Indicateur de chargement
│   ├── Pagination/      # Navigation pagination
│   ├── SearchBar/       # Barre de recherche
│   └── WikiInfo/        # Section Wikipedia
├── pages/               # Pages de l'application
├── hooks/               # Hooks personnalisés
├── services/            # Services API
├── utils/               # Utilitaires (formatage, validation)
├── context/             # Contextes React (favoris)
└── __tests__/           # Tests unitaires
```

## 🔗 APIs utilisées

- **[Open Library API](https://openlibrary.org/developers/api)** : Données des livres, recherche, couvertures
- **[Wikipedia API](https://www.mediawiki.org/wiki/API:Main_page)** : Descriptions et images complémentaires

## 🛠️ Technologies

| Technologie | Version | Usage |
|-------------|---------|-------|
| React | 19.2 | Framework UI |
| React Router | 6.30 | Routing |
| Vite | 7.2 | Build tool |
| Vitest | 4.0 | Tests unitaires |
| Testing Library | 16.3 | Tests composants |

## 📝 Scripts disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Démarre le serveur de développement |
| `npm run build` | Build pour la production |
| `npm run preview` | Prévisualise le build de production |
| `npm run test` | Lance les tests en mode watch |
| `npm run test:run` | Lance les tests une seule fois |
| `npm run lint` | Vérifie le code avec ESLint |

## 👥 Équipe

Projet académique réalisé par Hamza Hamdache, Cléo Henrioux et Mattis Robert.


