# Infrastructure Terraform — point d’entrée unique

`terraform plan` depuis `ClinicOs/infrastructure/` couvre **le réseau et le déploiement** :
VPC, sous-réseaux, NAT unique, VPC endpoints, ALB, ECS Fargate, RDS, S3, ECR,
Secrets Manager, IAM et le rôle GitHub OIDC.

```
infrastructure/
├── main.tf                 # provider + appels modules network / deployment
├── variables.tf            # toutes les variables du module racine
├── outputs.tf              # sorties agrégées (dont AWS_DEPLOY_ROLE_ARN)
├── secrets.tf              # secrets applicatifs (JWT, mail, superadmin)
├── github-oidc.tf          # rôle assumable par GitHub Actions
├── backend.hcl             # state S3 chiffré + verrou natif S3
├── backend.hcl.example
├── terraform.tfvars.example
├── bootstrap/              # à appliquer UNE fois : bucket state + table lock
├── network/                # module réseau
└── deployment/             # module applicatif
```

## 1. Mise en place initiale (à faire une seule fois, manuellement)

```powershell
cd ClinicOs\infrastructure\bootstrap
terraform init
terraform apply
# noter state_bucket_name et lock_table_name des outputs
```

Revenir à la racine :

```powershell
cd ..
# adapter backend.hcl si le nom du bucket diffère
terraform init -reconfigure -backend-config backend.hcl
# premier apply AVEC des droits admin : c'est lui qui crée le rôle OIDC
terraform apply
terraform output -raw github_deploy_role_arn
```

## 2. Configuration GitHub

**Variables** (`Settings → Secrets and variables → Actions → Variables`) :

| Variable | Valeur |
|---|---|
| `AWS_DEPLOY_ROLE_ARN` | sortie `github_deploy_role_arn` |
| `TF_STATE_BUCKET` | bucket créé par `bootstrap/` |
| `TF_STATE_KEY_PREFIX` | ex. `medical-saas` |
| `use_lockfile` | active dans le backend et la CI (Terraform >= 1.10) |

**Secrets** (`Settings → Secrets and variables → Actions → Secrets`) :

| Secret | Utilisation |
|---|---|
| `MAIL_USERNAME` | compte SMTP (Gmail) |
| `MAIL_PASSWORD` | mot de passe d’application SMTP |

Aucune clé `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` : la CI utilise OIDC.

## 3. Gestion des secrets applicatifs

| Secret | Où il vit | Injection |
|---|---|---|
| Mot de passe RDS | généré par RDS (`manage_master_user_password = true`) | `SPRING_DATASOURCE_PASSWORD` via `valueFrom` |
| `JWT_SECRET` | Secrets Manager `${project}-${env}-jwt` | `valueFrom` |
| Mail | Secrets Manager `${project}-${env}-app` | `MAIL_*` via `valueFrom` |
| Superadmin initial | Secrets Manager `${project}-${env}-superadmin` | `SUPERADMIN_BOOTSTRAP_*` via `valueFrom` |
| State Terraform | bucket S3 chiffré + verrou natif S3 | `backend.hcl` |

Règles appliquées :

- aucune valeur secrète dans Git, dans une image Docker ou dans un `tfvars` versionné ;
- `ignore_changes` sur les secrets générés : ils ne sont pas régénérés à chaque `apply`
  (sinon tous les tokens JWT seraient invalidés) ;
- le rôle ECS d’exécution ne lit que les ARN nécessaires ;
- après la création du premier compte super-admin, poser
  `enable_superadmin_bootstrap = false` (dans `terraform.tfvars` ou la CI) puis
  redéployer.

Rotation manuelle du JWT : créer une nouvelle version du secret
`${project}-${env}-jwt`, puis forcer le redéploiement ECS. Tous les utilisateurs
devront se reconnecter.

## 4. Pipeline CI/CD

`.github/workflows/ci.yaml` (sur chaque push/PR `main`) :

- backend : `mvnw -B clean verify` ;
- frontend : `npm ci`, `npm run lint`, `npm run build` ;
- infrastructure : `terraform fmt -check`, `terraform validate` (racine + bootstrap).

`.github/workflows/cd.yaml` (push `main` ou `workflow_dispatch`) :

```
OIDC AWS
  → terraform init (state S3)
  → apply #1 : réseau + ALB + RDS + secrets + ECR vides
  → récupération de l’ALB DNS
  → build/push image backend (ClinicOs/Dockerfile)
  → build/push image frontend (web_app/Dockerfile, build-arg NEXT_PUBLIC_API_BASE_URL)
  → apply #2 : task definitions avec le tag = SHA du commit
  → ecs update-service (x2) + wait services-stable
```

Le tag d’image est le SHA du commit : un rollback = re-déployer un SHA précédent.

### URLs

- Application web : `http://<alb-dns>`
- Backend (rewrites Next.js **et** application mobile) : `http://<alb-dns>:8080`

Le listener 8080 de l’ALB transmet le chemin **tel quel** au backend ; c’est
important car les controllers n’utilisent pas tous le préfixe `/api`.
L’application mobile doit donc être construite avec :

```
EXPO_PUBLIC_API_URL=http://<alb-dns>:8080
```

Côté web, `NEXT_PUBLIC_API_BASE_URL` est lu au **build** par `next.config.ts`.
La CI le passe en `--build-arg` lors du `docker build` du frontend.

## 5. État des points bloquants

Résolus :
- ✅ ElastiCache Redis est dans `deployment/redis.tf` (token dans Secrets Manager,
  injecté dans ECS via `REDIS_PASSWORD`). Le backend peut démarrer sur AWS.
- ✅ Le nom du bucket S3 est généré avec l’account id AWS quand `s3_bucket_name = ""`.
- ✅ `RoleAuthorizationTest` passe (65 tests) : la CI backend est verte.
- ✅ Les documents sont stockés dans S3 en AWS (`S3_ENABLED=true` injecté par ECS).
  Le mode local reste actif en développement et pour les tests. Les URL `/uploads/**`
  n'ont pas changé.

Contraintes du compte AWS Free Tier (si `apply` échoue sur RDS) :
- `backup_retention_period` doit rester à `1` (défaut retenu).
- Les anciennes versions mineures PostgreSQL disparaissent : utiliser `db_engine_version = "16"`
  (majeur seul) plutôt qu'un numéro exact comme `16.4`. Pour lister les versions disponibles :
  ```powershell
  aws rds describe-db-engine-versions --engine postgres --region eu-west-3 `
    --query "DBEngineVersions[].EngineVersion" --output text
  ```
  puis `-var="db_engine_version=<version>"` si nécessaire.

Encore ouverts (non bloquants pour le premier déploiement) :
- ALB en HTTP seul : ajouter un certificat ACM + listener HTTPS avant production.
- `/uploads/**` reste `permitAll()` dans `SecurityConfiguration` : à restreindre
  par dossier médical avant production.

## Reparation du verrouillage (decembre 2026)

Le backend utilise maintenant use_lockfile = true. La table DynamoDB historique n'est plus requise pour le module racine. Apres modification de backend.hcl, executer terraform init -reconfigure -backend-config backend.hcl. Ne pas utiliser -lock=false.
## Fichiers locaux et nettoyage

Les caches `.terraform/`, les plans `*.tfplan` et les logs `*.log` sont generes localement et ignores par Git. Les fichiers `.terraform.lock.hcl` sont conserves pour fixer les versions des providers.

Les anciens etats de recuperation et sauvegardes sont regroupes dans `.local/state-backups/`, ignore par Git. L'etat local actif `bootstrap/terraform.tfstate` reste a son emplacement. Ces sauvegardes peuvent contenir des secrets et doivent rester privees.

Apres suppression des caches, relancer `terraform init -reconfigure -backend-config backend.hcl` depuis ce dossier avant un prochain plan. Pour `bootstrap/`, utiliser `terraform init`. La valeur `key` du backend S3 doit correspondre a l'environnement vise.
