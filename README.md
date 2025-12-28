# Mini-Projet Banque Digitale

Application web de gestion bancaire développée avec Spring Boot (Backend) et Angular (Frontend), incluant l'authentification JWT.

## Fonctionnalités

### Backend (Spring Boot)
- ✅ Gestion des clients (CRUD)
- ✅ Gestion des comptes bancaires (Compte Courant et Compte Épargne)
- ✅ Gestion des opérations (Versement, Retrait, Virement)
- ✅ Authentification JWT
- ✅ Gestion des utilisateurs et mots de passe
- ✅ Audit trail (enregistrement de l'ID utilisateur pour chaque opération)

### Frontend (Angular)
- ✅ Interface de connexion
- ✅ Gestion des clients
- ✅ Gestion des comptes bancaires
- ✅ Opérations bancaires (Versement, Retrait, Virement)



## Guide de Connexion

### 👤 Utilisateur Admin

**Login :** `admin`  
**Mot de passe :** `admin123`

**Accès complet :**

#### 📊 Dashboard
- Accès au tableau de bord avec vue d'ensemble du système

#### 👥 Gestion des Clients
- ✅ **Voir** la liste de tous les clients
- ✅ **Voir** les détails d'un client
- ✅ **Créer** un nouveau client
- ✅ **Modifier** les informations d'un client existant
- ✅ **Supprimer** un client (action irréversible)
- ✅ **Exporter** la liste des clients en CSV

#### 💳 Gestion des Comptes Bancaires
- ✅ **Voir** la liste de tous les comptes (Courant et Épargne)
- ✅ **Voir** les détails d'un compte
- ✅ **Créer** un nouveau compte courant (avec solde initial et découvert)
- ✅ **Créer** un nouveau compte épargne (avec solde initial et taux d'intérêt)
- ✅ **Activer** un compte (changer le statut de CREATED à ACTIVATED)
- ✅ **Suspendre** un compte (changer le statut à SUSPENDED) - **Réservé aux admins**
- ✅ **Exporter** la liste des comptes en CSV

#### 💰 Opérations Bancaires
- ✅ **Voir** toutes les opérations d'un compte
- ✅ **Effectuer un versement** (créditer un compte)
- ✅ **Effectuer un retrait** (débiter un compte)
- ✅ **Effectuer un virement** (transfert entre comptes)
- ✅ **Voir l'historique** des opérations d'un compte avec pagination

#### 👤 Gestion des Utilisateurs (Réservé aux admins uniquement)
- ✅ **Voir** la liste de tous les utilisateurs du système
- ✅ **Créer** un nouvel utilisateur (avec nom d'utilisateur, email, mot de passe et rôles)
- ✅ **Modifier** les informations d'un utilisateur (email, rôles, statut actif/inactif)
- ✅ **Supprimer** un utilisateur

#### 🔐 Paramètres
- ✅ **Modifier son propre mot de passe**

---

### 👨‍💼 Utilisateur Employé

**Login :** `employe`  
**Mot de passe :** `employe123`

**Accès limité :**

#### 📊 Dashboard
- Accès au tableau de bord avec vue d'ensemble du système

#### 👥 Gestion des Clients
- ✅ **Voir** la liste de tous les clients
- ✅ **Voir** les détails d'un client
- ✅ **Créer** un nouveau client
- ✅ **Modifier** les informations d'un client existant
- ❌ **Supprimer** un client (réservé aux admins)
- ✅ **Exporter** la liste des clients en CSV

#### 💳 Gestion des Comptes Bancaires
- ✅ **Voir** la liste de tous les comptes (Courant et Épargne)
- ✅ **Voir** les détails d'un compte
- ✅ **Créer** un nouveau compte courant (avec solde initial et découvert)
- ✅ **Créer** un nouveau compte épargne (avec solde initial et taux d'intérêt)
- ✅ **Activer** un compte (changer le statut de CREATED à ACTIVATED)
- ❌ **Suspendre** un compte (réservé aux admins)
- ✅ **Exporter** la liste des comptes en CSV

#### 💰 Opérations Bancaires
- ✅ **Voir** toutes les opérations d'un compte
- ✅ **Effectuer un versement** (créditer un compte)
- ✅ **Effectuer un retrait** (débiter un compte)
- ✅ **Effectuer un virement** (transfert entre comptes)
- ✅ **Voir l'historique** des opérations d'un compte avec pagination

#### 👤 Gestion des Utilisateurs
- ❌ **Accès interdit** - La section "Utilisateurs" n'est pas visible dans le menu
- ❌ **Créer, modifier ou supprimer** des utilisateurs (réservé aux admins)

#### 🔐 Paramètres
- ✅ **Modifier son propre mot de passe**

---

### 🔒 Résumé des Différences

| Fonctionnalité | Admin | Employé |
|----------------|-------|---------|
| Voir Dashboard | ✅ | ✅ |
| Voir Clients | ✅ | ✅ |
| Créer Client | ✅ | ✅ |
| Modifier Client | ✅ | ✅ |
| **Supprimer Client** | ✅ | ❌ |
| Voir Comptes | ✅ | ✅ |
| Créer Compte | ✅ | ✅ |
| Activer Compte | ✅ | ✅ |
| **Suspendre Compte** | ✅ | ❌ |
| Opérations (Versement/Retrait/Virement) | ✅ | ✅ |
| Voir Historique | ✅ | ✅ |
| **Gérer Utilisateurs** | ✅ | ❌ |
| Modifier Mot de Passe | ✅ | ✅ |


