# Configuration du backend S3 (state chiffre + verrou natif S3).
# Le bucket est cree par `infrastructure/bootstrap/`.

bucket         = "medical-saas-tfstate-eu-west-3-20261122"
key            = "medical-saas/dev/terraform.tfstate"
region         = "eu-west-3"
use_lockfile   = true
encrypt        = true
