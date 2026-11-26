# KoboTrack

KoboTrack est une application web de gestion de budget et de suivi d’un objectif d’épargne. Elle permet d’enregistrer ses revenus et dépenses, de visualiser sa progression et de consulter son solde dans la devise choisie.

## Fonctionnalités

- **Profil et objectif** : formulaire de bienvenue avec nom, objectif, devise d’épargne et montant cible. Le profil et l’objectif peuvent ensuite être modifiés depuis l’en-tête.
- **Transactions** : ajout et suppression de revenus ou de dépenses, avec une date et une catégorie.
- **Catégories personnalisées** : création de catégories qui restent disponibles dans le formulaire et les filtres.
- **Tableau de bord** : résumé des revenus, dépenses et solde disponible. Le solde peut être masqué.
- **Progression de l’objectif** : montant cible, pourcentage, barre de progression et animations aux paliers de 25 %, 50 %, 75 % et 100 %.
- **Graphique et historique** : répartition des dépenses par catégorie et filtres par type ou catégorie.
- **Convertisseur de devises** : conversion dans les deux sens et inversion des devises. Les taux affichés sont indicatifs.
- **Personnalisation** : thème clair ou sombre.

## Lancer l’application

KoboTrack est un projet front-end sans dépendances ni étape de compilation. Pour éviter les restrictions du navigateur sur les requêtes réseau, lance-le de préférence depuis un serveur local.

### Avec Python

Dans un terminal, place-toi dans le dossier du projet puis exécute :

```bash
python -m http.server 8000
```

Ouvre ensuite [http://localhost:8000](http://localhost:8000) dans ton navigateur.

### Avec Visual Studio Code

Ouvre le dossier du projet dans Visual Studio Code et lance `index.html` avec l’extension **Live Server**.

## Première utilisation

Lors de la première visite, renseigne ton nom, le titre de ton objectif, ta devise d’épargne et le montant à atteindre. Le montant cible doit être d’au moins 10 unités de la devise choisie.

Depuis le tableau de bord :

1. Utilise **Nouvelle transaction** pour accéder au formulaire et enregistrer un revenu ou une dépense.
2. Choisis une catégorie existante ou crée-en une avec **Ajouter une catégorie**.
3. Modifie le montant cible depuis la carte **Objectif Principal**.
4. Utilise **Modifier mon profil** pour mettre à jour ton nom et ton objectif. La devise reste fixe afin de préserver la cohérence des transactions déjà enregistrées.
5. Ouvre **Convertisseur de devise** pour effectuer une conversion.

La progression est calculée à partir du solde net positif (revenus moins dépenses), rapporté au montant cible; elle est plafonnée à 100 %.

## Données et limites actuelles

Les données sont enregistrées localement dans le navigateur, sous la clé `kobotrack_data_v1`. Elles ne sont pas synchronisées entre appareils et il n’y a pas encore de création de compte ni de sauvegarde sur un serveur. Effacer les données du site dans le navigateur peut supprimer les informations enregistrées.

Le convertisseur récupère des taux indicatifs depuis [fawazahmed0/currency-api](https://github.com/fawazahmed0/exchange-api), via jsDelivr. Une connexion Internet est nécessaire pour actualiser ces taux; le suivi du budget reste disponible sans eux. La police Plus Jakarta Sans est chargée depuis Google Fonts.

## Technologies

- HTML
- CSS
- JavaScript sans framework
- `localStorage` pour la persistance locale
- Canvas pour le graphique des dépenses
- `Intl.NumberFormat` et API de taux de change pour l’affichage et la conversion des devises

## Structure du projet

```text
KoboTrack/
├── index.html   # Structure des pages et formulaires
├── style.css    # Mise en page, thèmes, animations et responsive
├── script.js    # État, stockage, calculs et interactions
└── README.md    # Documentation du projet
```

## Vérification rapide

Il n’y a pas de suite de tests automatisés configurée. Pour vérifier la syntaxe JavaScript, si Node.js est installé :

```bash
node --check script.js
```