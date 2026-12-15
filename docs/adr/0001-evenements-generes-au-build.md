# 0001. Page Événements générée au build, reconstruite chaque nuit

- Statut : Accepté
- Date : décembre 2026
- Décideuse : Manon Carbonnel

## Contexte

La page Événements doit montrer les prochains meetups et les derniers replays sans que personne n'ait à la mettre à jour à la main. Le site est un export statique sur GitHub Pages : il n'a pas de serveur.

## Décision

Les données sont lues **au moment du build**, depuis des sources publiques qui ne demandent pas de clé :

- le flux iCal du groupe Meetup, complété par les données structurées (JSON-LD) de la page de chaque événement ;
- le flux RSS de la playlist YouTube des replays.

Les images (affiches Meetup, miniatures YouTube) sont copiées dans le site, pour ne rien charger depuis Meetup ou YouTube à l'affichage.

Le workflow de déploiement se relance **chaque nuit à 4 h UTC** (`schedule` dans `deploy.yml`), et peut être lancé à la main.

Si une source ne répond pas, le build continue et la page affiche des liens vers Meetup et YouTube.

## Options écartées

- **Appels depuis le navigateur** : chaque visite dépendrait de Meetup et YouTube (performance, vie privée, panne visible), et l'API Meetup demande une clé.
- **Serveur ou fonction serverless** : à maintenir et à héberger, pour un besoin qu'une reconstruction quotidienne couvre.
- **Saisie manuelle** : déjà faite sur Meetup et YouTube, ce serait un doublon.

## Conséquences

- Un événement publié sur Meetup apparaît sur le site au plus tard le lendemain matin, ou tout de suite avec un lancement manuel.
- Un changement de format de Meetup ou YouTube peut vider la page sans casser le build : le surveiller à chaque évolution des flux.
- Le cache des réponses (`.next/cache`, restauré par la CI) expire au bout d'une heure, pour que la reconstruction de nuit relise les flux.
