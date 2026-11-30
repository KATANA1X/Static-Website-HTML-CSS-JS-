# KoboTrack

KoboTrack est une application web de gestion de budget et de suivi d’un objectif d’épargne. Elle permet d’enregistrer ses revenus et dépenses, de visualiser sa progression et de consulter son solde dans la devise choisie.

## Fonctionnalités

- **Profil et objectif** : formulaire de bienvenue avec nom, objectif, devise d’épargne, montant cible, taux d’épargne souhaité et date limite. Le profil et ces réglages peuvent ensuite être modifiés.
- **Transactions** : ajout et suppression de revenus ou de dépenses, avec une date et une catégorie.
- **Catégories personnalisées** : création de catégories qui restent disponibles dans le formulaire et les filtres.
- **Tableau de bord** : résumé des revenus, dépenses et solde disponible. Le solde peut être masqué.
- **Progression de l’objectif** : montant cible, pourcentage, barre de progression et animations aux paliers de 25 %, 50 %, 75 % et 100 %.
- **Plan d’épargne** : choix d’un taux entre 0 et 100 % avec raccourcis 10 %, 20 % et 30 %. KoboTrack calcule la cible en appliquant ce taux aux revenus enregistrés et compare l’épargne suivie à cette cible. Lors de la saisie d’un revenu, le formulaire suggère la part à mettre de côté sans modifier la transaction.
- **Échéance** : date limite modifiable depuis le formulaire de bienvenue et le tableau de bord. Le tableau de bord indique le nombre de jours restants et les montants quotidiens et hebdomadaires nécessaires pour atteindre l’objectif.
- **Conseils budgétaires** : repères 50/30/20, automatisation de l’épargne, suivi des dépenses variables et préparation de l’échéance. Le conseil mis en avant s’adapte au taux choisi, aux revenus et dépenses enregistrés, à l’épargne suivie et à la proximité de la date limite.
- **Accès discret au plan** : les réglages du taux et de l’échéance restent repliés derrière un bouton secondaire « Afficher le plan d’épargne »; la section de conseils reste visible sur l’accueil.
- **Graphique et historique** : répartition des dépenses par catégorie et filtres par type ou catégorie.
- **Convertisseur de devises** : conversion dans les deux sens et inversion des devises. Les taux affichés sont indicatifs.
- **Personnalisation** : thème clair ou sombre.

## Lancer l’application

KoboTrack est un projet front-end sans framework ni étape de compilation. Il utilise des modules ES; Chrome bloque leur chargement si tu ouvres `index.html` directement avec une adresse `file://`. Dans ce cas, la page affiche un guide de lancement plutôt qu’un écran vide.

Pour accélérer le démarrage, `index.html` précharge les modules JavaScript principaux. La police distante est chargée après l’affichage initial et les taux de change ne sont demandés qu’à l’ouverture du convertisseur. Si un module ne peut pas démarrer, un message explique comment ouvrir l’application correctement.

### Avec Visual Studio Code

Ouvre le dossier du projet dans Visual Studio Code, installe ou active l’extension **Live Server**, puis fais un clic droit sur `index.html` et choisis **Open with Live Server**. La page s’ouvre alors dans Chrome avec une adresse locale `http://...`.

## Première utilisation

Lors de la première visite, renseigne ton nom, le titre de ton objectif, ta devise d’épargne, le montant à atteindre et le pourcentage de revenus que tu veux épargner. Tu peux également choisir une date limite. Le montant cible doit être d’au moins 10 unités de la devise choisie; le taux d’épargne doit être compris entre 0 et 100 %.

Depuis le tableau de bord :

1. Utilise **Nouvelle transaction** pour accéder au formulaire et enregistrer un revenu ou une dépense.
2. Choisis une catégorie existante ou crée-en une avec **Ajouter une catégorie**.
3. Modifie le montant cible depuis la carte **Objectif Principal**.
4. Utilise **Modifier mon profil** pour mettre à jour ton nom et ton objectif. La devise reste fixe afin de préserver la cohérence des transactions déjà enregistrées.
5. Ouvre **Convertisseur de devise** pour effectuer une conversion.
6. La section de conseils est directement visible. Ouvre **Afficher le plan d’épargne** pour modifier le taux ou la date limite et consulter la cible calculée ainsi que le rythme quotidien/hebdomadaire.

La progression est calculée à partir du solde net positif (revenus moins dépenses), rapporté au montant cible; elle est plafonnée à 100 %.
La cible de taux d’épargne est distincte de cet objectif : elle correspond à la somme des revenus enregistrés multipliée par le taux choisi. La progression du taux compare le solde net positif à cette cible.

Il n’y a pas de bouton d’exportation actuellement. Si une exportation est ajoutée, son action devra rester discrètement dans la section concernée (par exemple l’historique des transactions), plutôt qu’en haut de page ou dans la navigation.

## Données et limites actuelles

Les données sont enregistrées localement dans le navigateur, sous la clé `kobotrack_data_v1`. Elles ne sont pas synchronisées entre appareils et il n’y a pas encore de création de compte ni de sauvegarde sur un serveur. Effacer les données du site dans le navigateur peut supprimer les informations enregistrées.

Le convertisseur récupère des taux indicatifs depuis [fawazahmed0/currency-api](https://github.com/fawazahmed0/exchange-api), via jsDelivr, uniquement lorsqu’il est ouvert. Une connexion Internet est nécessaire pour actualiser ces taux; le suivi du budget reste disponible sans eux. La police Plus Jakarta Sans est chargée après l’affichage initial depuis Google Fonts; une police système sert de remplacement si le réseau est lent ou indisponible.

## Technologies

- HTML
- CSS
- JavaScript sans framework
- Modules JavaScript natifs (`script.js` importe le module `js/i18n.js`)
- `localStorage` pour la persistance locale
- Canvas pour le graphique des dépenses
- `Intl.NumberFormat` et API de taux de change pour l’affichage et la conversion des devises

## Structure du projet

```text
KoboTrack/
├── index.html   # Structure des pages et formulaires
├── style.css    # Mise en page, thèmes, plan d’épargne, animations et responsive
├── script.js    # Module principal : état, stockage, calculs et interactions
├── js/
│   └── i18n.js  # Module de traduction (FR, EN, ES, DE, ZH)
└── README.md    # Documentation du projet
```

Les préférences (dont le taux d’épargne et l’échéance), le profil et les transactions sont enregistrés dans `localStorage`, sous la clé `kobotrack_data_v1`. L’application utilise des modules ES natifs et doit donc être ouverte via un serveur local, par exemple Live Server dans Visual Studio Code.

## Vérification rapide

Il n’y a pas de suite de tests automatisés configurée. Pour vérifier la syntaxe JavaScript, si Node.js est installé :

```bash
node --check script.js
node --check js/i18n.js
```
