# GasBuddy

Prix des carburants par station aux États-Unis et au Canada via GasBuddy

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **GasBuddy** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

L'intégration lit le site public de GasBuddy (cloud, sans compte ni clé d'API). Elle ne fonctionne que pour les stations des **États-Unis** et du **Canada**.

- **Identifiants des stations** : les identifiants GasBuddy des stations à suivre, séparés par des virgules (10 au plus). Pour en trouver un, saisissez un code postal ou une ville dans l'action **Trouver des stations** : les identifiants s'affichent sous le bouton. C'est aussi le nombre à la fin de l'adresse d'une station sur gasbuddy.com.
- **Intervalle de rafraîchissement** : fréquence de lecture des prix, en secondes (15 minutes minimum).

Le bouton **Actualiser les prix maintenant** lit toutes les stations immédiatement.

## Utilisation

Ouvrez l'onglet **Découverte** et ajoutez les stations : chacune devient un appareil avec quatre prix en lecture seule (ordinaire, intermédiaire, premium, diesel). Un carburant que la station ne vend pas reste vide. Les prix sont en dollars (USD ou CAD), par gallon US aux États-Unis et par litre au Canada, et leur historique est conservé.

## Scènes et tableaux de bord

- **Déclencheur** _Prix du carburant modifié_ : émis quand un prix diffère de la lecture précédente. Filtrez par station et carburant ; la scène reçoit le nom de la station, le carburant, le nouveau et l'ancien prix.
- **Action** _Actualiser les prix des carburants_ : lit toutes les stations maintenant (renvoie le nombre de stations mises à jour).
- **Action** _Trouver la station la moins chère_ : pour un carburant, indique si une station a été trouvée, son nom et son prix.
- **Widget** _Prix des carburants_ : les stations suivies pour un carburant (à choisir dans les réglages du widget), de la moins chère à la plus chère, avec un bouton d'actualisation.

L'action d'actualisation et le bouton du widget n'émettent pas le déclencheur _Prix du carburant modifié_ : seule la lecture périodique le fait.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-gasbuddy/issues). GasBuddy n'a pas d'API publique : si le site change, la lecture peut s'arrêter jusqu'à la mise à jour de l'intégration.
