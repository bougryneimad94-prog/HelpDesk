# Helpdesk / Ticketing Interne

Système de gestion de tickets internes construit avec Laravel 11+ et ReactJS.

## Fonctionnalités
- Gestion des utilisateurs (Admin, Agent, Demandeur)
- Création et suivi de tickets
- Système de messagerie temps réel entre demandeur et agent
- Historique des changements de statut
- Administration des catégories et priorités
- Tableau de bord avec statistiques simples

## Prérequis
- PHP 8.2+
- Node.js & NPM
- MySQL

## Installation

### 1. Backend (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### 2. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

## Identifiants de test
- **Admin**: admin@test.com / password
- **Agent**: agent@test.com / password
- **Demandeur**: demandeur@test.com / password

## Technologies
- **Backend**: Laravel 11, Sanctum
- **Frontend**: React, Vite, Axios, Lucide-React, CSS (Vanilla)
- **Base de données**: MySQL
