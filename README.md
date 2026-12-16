# Magic Url
An application to make shorter URL 

## Télécharger et lancer
```bash
docker pull ghcr.io/nuxhi/magicurl:latest
docker run -d --name magicurl -p 3000:3000 ghcr.io/nuxhi/magicurl:latest
```
Application : http://localhost:3000

## Ouvrir un shell dans le conteneur
```bash
docker exec -it -u root magicurl sh
```

## Installer et lancer les outils (dans le conteneur)
```sh
apk add --no-cache htop iftop iproute2
htop        # processus, CPU et mémoire (q pour quitter)
iftop       # trafic réseau en direct (q pour quitter)
ss -tunap   # ports ouverts et connexions
ip a        # interfaces et adresses IP
```

## Arrêter, redémarrer, supprimer
```bash
docker stop magicurl
docker start magicurl
docker rm -f magicurl
```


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
