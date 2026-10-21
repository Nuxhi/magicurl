# Magic Url
An application to make shorter URL 

## SOLID 

**S — Single Responsibility :** 
> une classe/un module = une seule raison de changer. Ex. :  service UrlService gère la logique métier, pas l'accès à la base (c'est le rôle du repository) ni le formatage des réponses HTTP (rôle du contrôleur). 
EN GROS :  Une classe doit avoir une seule responsabilité

**O — Open/Closed :** 
>ouvert à l'extension, fermé à la modification. Ex. : ajouter un nouveau "générateur de code" (aléatoire, base62, personnalisé) sans réécrire le code existant, via une interface CodeGenerator.
EN GROS : Le code doit être ouvert à l’extension, mais fermé à la modification.

**L — Liskov Substitution :**
> toute sous-classe doit pouvoir remplacer sa classe mère sans casser le programme. Ex. : n'importe quelle implémentation de Shortener doit se comporter de façon cohérente. 
EN GROS : Une classe fille doit pouvoir remplacer sa classe mère sans casser le programme.

**I — Interface Segregation :** 
>mieux vaut plusieurs petites interfaces qu'une grosse. Ex. : Clickable et Expirable séparés plutôt qu'un méga-contrat UrlFeature. EN 
GROS : Il vaut mieux avoir plusieurs petites interfaces spécialisées qu’une grosse interface générale.

**D — Dependency Inversion :** 
>dépendre des abstractions, pas des implémentations. Ex. : ton service reçoit un UrlRepository (interface), pas une instance directe de PostgreSQL — indispensable pour mocker la base dans tes tests unitaires du pipeline CI ! 
EN GROS ; Les modules doivent dépendre d’abstractions plutôt que d’implémentations concrètes.


## CI-CD : 
![CI-CD](img/cicd.png)

## Magic URL 

Plan : 

Utilisation du **camelCase**
**Backend :** ExpressJs
**Frontend :**  HTML5 CSS3

Pourquoi ? 
- Express est simple et légé
- Embarque énorméménet d'outil
- Beaucoup plus simple que du laravel.
- énorme communauté
- Une documentation abondante, 
- Parfait pour les tests et le CI/CD ( testé en un clin d'œil avec Jest + Supertest (l'app tourne en mémoire, pas besoin d'un navigateur) )


Le plan de l'app : 

navbar,
main -> page principal, une barre ou l'on tape l'url que l'on souhaite réduire. 

login / register -> page de connexion ou d'inscirption. 

userProfile -> permet a l'utilisateur de modifié les informations le concernant.

userHistory -> permet a l'utilisateur de suivre l'activité des url. permet de les désactivité ou les supprimers.

worldHistory -> Permet de voir l'historique de tous les liens créer

**Version du 26/09/2026** 


## Commande d'installation : 

[**NodeJs est requis.**](https://nodejs.org/en/download)
**Version du projet : v24.21.0**

> [Doc express](https://expressjs.com/en/5x/starter/basic-routing/)

```
npm install
```


```
set DEBUG=myapp:* & npm start
```

pour lancer en prod
```
npm start
```
sinon 
```
npm run dev
```
