# Configuration de production

## Backend Spring Boot

`src/main/resources/application-prod.yaml` complete la configuration commune.
Activer avec `SPRING_PROFILES_ACTIVE=prod` dans la definition de tache ECS.
Choisir ce profil ne cree pas de nouvelles ressources AWS. En revanche, choisir
un environnement Terraform `prod` utilise un autre etat et peut creer une autre infrastructure.

Variables requises, injectees par ECS (aucun secret a mettre dans Git) :

| Variable | Source |
| --- | --- |
| SPRING_DATASOURCE_URL | `jdbc:postgresql://<RDS address>:5432/<database>` |
| SPRING_DATASOURCE_USERNAME | Utilisateur PostgreSQL |
| SPRING_DATASOURCE_PASSWORD | Secrets Manager, secret RDS |
| REDIS_HOST, REDIS_PASSWORD | ElastiCache et Secrets Manager |
| JWT_SECRET | Secrets Manager |
| MAIL_USERNAME, MAIL_PASSWORD | Secrets Manager |
| APP_FRONTEND_URL | Origine publique exacte du frontend |
| CORS_ALLOWED_ORIGINS | Facultatif : origines explicites separees par des virgules |
| UPLOAD_BASE_URL | Origine publique desservant les documents |
| S3_MEDICAL_DOCUMENTS_BUCKET | Bucket medical prive |
| AWS_REGION | Region AWS, `eu-west-3` par defaut |

Hors ECS, fournir les memes variables via l'environnement du processus.
Redis utilise TLS dans ce profil, comme l'ElastiCache declare par Terraform.
Les logs restent sur la sortie standard pour CloudWatch. Seuls health et info
sont exposes par Actuator ; Swagger est desactive.

Le profil valide le schema avec Hibernate par defaut. Les fichiers SQL
de migration doivent etre appliques par une procedure de migration avant le
demarrage. La presence de fichiers dans `db/migration` ne suffit pas a les executer.
Les variables d'environnement Spring peuvent surcharger les valeurs du profil.
Ne pas injecter `SPRING_JPA_HIBERNATE_DDL_AUTO=update` en production.
Pour le test HTTP sur l'environnement Terraform `dev` uniquement, ECS injecte
explicitement `JPA_DDL_AUTO=update` pour initialiser le schema. Les autres
environnements conservent `validate`.

Pour le tout premier administrateur uniquement, injecter explicitement
`SUPERADMIN_BOOTSTRAP_EMAIL` et `SUPERADMIN_BOOTSTRAP_PASSWORD`, puis les retirer.

## CORS selon le mode de deploiement

En local, les origines par defaut sont `http://localhost:3000` (ou APP_FRONTEND_URL)
et `http://127.0.0.1:3000`. Avec le profil `prod`, seule APP_FRONTEND_URL est
autorisee par defaut. `CORS_ALLOWED_ORIGINS` remplace cette liste dans les deux
modes : par exemple `https://app.example.com,https://admin.example.com`.
Utiliser des origines exactes (schema, hote, port), sans chemin ni slash final.
Ne pas autoriser `*` avec les credentials. Le frontend web garde `/api` comme
base relative ; Next.js transmet les requetes au backend. Spring doit aussi
accepter l'en-tete Origin conserve par ce proxy.

## Frontend Next.js

Le fichier `cabinetOs_Ui/web_app/.env.production.example` est un modele sans secret.
Pour un build local, le copier en `.env.production.local` et renseigner l'origine
du backend. Les fichiers reels `.env*` restent ignores par Git.

La configuration actuelle conserve les appels navigateur sur `/api` et transmet
les requetes au backend via les rewrites de `next.config.ts`. La destination
`NEXT_PUBLIC_API_BASE_URL` est fixee au build : changer uniquement la variable
du conteneur ne change pas cette destination. Ne jamais placer de mot de passe,
JWT_SECRET ou cle AWS dans une variable `NEXT_PUBLIC_*`.

Avec Docker/ECS, le Dockerfile exclut les fichiers `.env*`. Fournir la valeur
via `--build-arg NEXT_PUBLIC_API_BASE_URL=<origine-backend>` ; le workflow CD
le fait deja. Le serveur standalone ecoute sur `0.0.0.0:3000`.

## Test HTTP avec Terraform

L'environnement existant reste `dev`, avec le profil Spring `prod`. Les origines
applicatives sont `http://<alb-dns>` et `http://<alb-dns>:8080`. Le frontend est
construit avec cette seconde origine. L'ALB transmet les requetes web, y compris
`/api/*`, a Next.js ; Next.js retire ce prefixe avant de joindre le backend.
L'URL JDBC utilise `postgres.address` et un seul port. L'image backend fournit
`curl` pour son healthcheck. ECS laisse 300 secondes de grace au demarrage et
le backend dispose de 240 secondes de periode initiale pour son healthcheck.
Next.js recoit explicitement `HOSTNAME=0.0.0.0` dans ECS pour que le serveur
reponde aussi aux controles sur `127.0.0.1`. Le circuit breaker est active.

La CD appelle la CI et attend sa reussite, construit/publie les images, puis
effectue un seul plan/apply avec le SHA du commit. Elle requiert une infrastructure
deja provisionnee et ne remet plus les services sur une image `bootstrap`.
Le role GitHub declare quatre actions explicites de lecture ElastiCache pour
le rafraichissement Terraform, sans permission ElastiCache d'ecriture ajoutee.

HTTP est reserve aux essais avec des donnees fictives. Avant un usage reel,
configurer ACM et le listener HTTPS de l'ALB puis les origines HTTPS finales.

## Deploiement HTTP verifie le 29 novembre 2026

- Application : http://medical-saas-dev-alb-495266900.eu-west-3.elb.amazonaws.com
- Images ECR : `http-test-20261129` (backend et frontend).
- Environnement Terraform : `dev`, profil Spring : `prod`.
- Backend : 520 tests Linux Java 21 passes, sans echec.
- Frontend : lint et build de production passes.
- Verification HTTP : `/`, `/login`, `/api/home/cabinets` repondent 200.
- Backend `/actuator/health` : UP ; les deux taches ECS revision 4 sont HEALTHY.

Les images ont ete construites et publiees depuis le checkout local, puis les
changements appliques a l'infrastructure existante. Aucun commit ou push global
des nombreux changements locaux du depot n'a ete effectue. Les corrections
CI/CD doivent etre incluses dans une publication Git ulterieure pour les prochains
deploiements automatiques.
