# Architecture des Données Mock

Ce document décrit l'architecture et l'utilisation des données mock dans l'application.

## Vue d'ensemble

L'application utilise un système de données mock pour le développement frontend. Toutes les fonctions mock sont définies dans `src/lib/mock-data.ts` et utilisent localStorage pour la persistance des données entre les rechargements de page.

## Structure des données

### Données de base

Les données mock de base sont définies comme constantes dans `mock-data.ts` :
- `mockProducts` : Liste des produits
- `mockMovements` : Liste des mouvements de stock
- `mockSuppliers` : Liste des fournisseurs
- `mockCategories` : Liste des catégories
- `mockInventories` : Liste des inventaires
- `mockTransfers` : Liste des transferts
- `mockLocations` : Liste des emplacements

### Persistance localStorage

Toutes les fonctions de lecture (`fetchMock*`) vérifient d'abord localStorage pour récupérer les données modifiées. Si aucune donnée n'est trouvée dans localStorage, elles retournent les données mock de base.

Les fonctions de création/modification/suppression (`createMock*`, `updateMock*`, `deleteMock*`) sauvegardent automatiquement les modifications dans localStorage.

## Fonctions disponibles

### Produits
- `fetchMockProducts()` : Récupère la liste des produits
- Les produits sont mis à jour automatiquement lors de la création de mouvements

### Mouvements
- `fetchMockMovements()` : Récupère la liste des mouvements
- `createMockMovement(data)` : Crée un nouveau mouvement et met à jour le stock du produit

### Fournisseurs
- `fetchMockSuppliers()` : Récupère la liste des fournisseurs avec le nombre de produits associés

### Catégories
- `fetchMockCategories()` : Récupère la liste des catégories

### Inventaires
- `fetchMockInventories()` : Récupère la liste des inventaires
- `createMockInventory(data)` : Crée un nouvel inventaire
- `getMockInventory(id)` : Récupère un inventaire avec ses items
- `updateMockInventory(id, data)` : Met à jour un inventaire
- `deleteMockInventory(id)` : Supprime un inventaire

### Transferts
- `fetchMockTransfers()` : Récupère la liste des transferts
- `createMockTransfer(data)` : Crée un nouveau transfert

### Emplacements
- `fetchMockLocations()` : Récupère la liste des emplacements

### Utilisateur
- `fetchMockUser()` : Récupère le profil utilisateur et ses organisations
- `updateMockUser(data)` : Met à jour le profil utilisateur
- `changeMockUserPassword(data)` : Change le mot de passe (simulation)

### Organisations
- `fetchMockOrganizations()` : Récupère la liste des organisations
- `getMockOrganization(id)` : Récupère une organisation avec ses membres
- `updateMockOrganization(id, data)` : Met à jour une organisation
- `addMockMember(organizationId, data)` : Ajoute un membre à une organisation
- `updateMockMemberRole(organizationId, memberId, newRole)` : Met à jour le rôle d'un membre
- `removeMockMember(organizationId, memberId)` : Retire un membre d'une organisation

### Dashboard et Rapports
- `fetchMockDashboardStats()` : Récupère les statistiques du dashboard
- `fetchMockReports()` : Récupère les données de rapport complètes
- `fetchMockNotifications()` : Génère les notifications basées sur l'état des produits

## Clés localStorage

Les données sont stockées dans localStorage avec les clés suivantes :
- `mockProducts` : Produits
- `mockMovements` : Mouvements
- `mockTransfers` : Transferts
- `mockInventories` : Inventaires
- `mockUser` : Profil utilisateur
- `mockUserPasswordChanged` : Indication de changement de mot de passe
- `mockOrganization-{id}` : Organisation spécifique (ex: `mockOrganization-org-1`)

## Migration vers API réelle

Pour migrer vers une API réelle, il suffit de :
1. Remplacer les appels aux fonctions `fetchMock*`, `createMock*`, etc. par des appels `fetch()` vers les routes API
2. Supprimer les commentaires `// TODO: Remplacer par un appel API réel`
3. Adapter les formats de données si nécessaire

Tous les appels API sont déjà commentés dans le code avec des instructions TODO pour faciliter la migration.

## Notes importantes

- Les données mock sont persistées dans localStorage, donc elles survivent aux rechargements de page
- Pour réinitialiser les données, il suffit de vider localStorage dans la console du navigateur
- Les fonctions mock simulent des délais réseau (300-500ms) pour un comportement réaliste
- Les erreurs sont gérées de la même manière que dans une vraie API

