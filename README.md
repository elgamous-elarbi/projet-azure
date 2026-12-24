# Mini-plateforme de stockage cloud locale

Projet final de Cloud Computing — ENSA Tanger, GSR3  
Étudiant : EL Gamous El-arbi

L’application permet d’envoyer, de lister, de télécharger et de supprimer des fichiers. Une API Azure Functions en JavaScript communique avec Azurite, qui émule Azure Blob Storage. Le conteneur Blob `uploads` est créé si nécessaire. L’interface web et l’API tournent en local avec Docker Compose.

## Prérequis et démarrage

Docker avec Docker Compose. Pour le premier lancement, prévoir une connexion Internet pour récupérer les images et les dépendances.

```bash
docker compose up -d --build
docker compose ps
```

- Interface web : http://localhost:7074/api/web
- Liste des fichiers : http://localhost:7074/api/list
- Accès local à Azurite pour les liens SAS : `127.0.0.1:10010`

## Démarrage direct sous WSL2

Prérequis : Node.js 22, npm, Azure Functions Core Tools v4 et Azurite.
Les commandes suivantes se lancent depuis la racine du dépôt cloné.

Dans un premier terminal Ubuntu, démarrez Azurite et laissez-le tourner :

```bash
azurite --location .azurite --skipApiVersionCheck
```

Dans un deuxième terminal Ubuntu :

```bash
cd api
npm ci
test -e local.settings.json || cp local.settings.example.json local.settings.json
func start
```

Ouvrez http://localhost:7071/api/web ou testez http://localhost:7071/api/list.
`UseDevelopmentStorage=true` configure la connexion vers l’instance Azurite locale.

## Routes de l’API

| Méthode | Route | Fonction |
|---|---|---|
| GET | `/api/web` | Afficher l’interface web |
| GET | `/api/list` | Lister les fichiers du conteneur |
| POST | `/api/upload` | Envoyer un fichier multipart dans le champ `file` |
| GET | `/api/download?filename=demo.txt` | Télécharger un fichier |
| DELETE | `/api/delete?filename=demo.txt` | Supprimer un fichier |
| GET | `/api/sas?filename=demo.txt` | Générer un lien en lecture seule valable 10 minutes |

## Test rapide

```bash
printf 'Bonjour Azure !\n' > /tmp/demo.txt
curl -fsS -F 'file=@/tmp/demo.txt' http://localhost:7074/api/upload
curl -fsS http://localhost:7074/api/list
curl -fsS 'http://localhost:7074/api/download?filename=demo.txt' -o /tmp/demo-copie.txt
cmp /tmp/demo.txt /tmp/demo-copie.txt
curl -i 'http://localhost:7074/api/sas?filename=demo.txt'
curl -i -X DELETE 'http://localhost:7074/api/delete?filename=demo.txt'
```

La suppression renvoie `204 No Content`. Une demande de téléchargement pour un fichier absent renvoie `404`.

## Organisation du dépôt

- `api/` — Configuration Azure Functions et routes JavaScript.
- `frontend/` — Interface HTML et JavaScript.
- `Dockerfile` et `docker-compose.yml` — Construction et démarrage des services.
- `screenshots/` — Captures des tests et de l’interface.

Pour arrêter les services en conservant les fichiers dans le volume Docker :

```bash
docker compose down
```
