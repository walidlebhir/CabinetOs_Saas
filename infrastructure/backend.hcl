# Configuration du backend S3 (state chiffre + verrou DynamoDB).
# Le bucket et la table sont crees par `infrastructure/bootstrap/`.

bucket         = "medical-saas-tfstate-eu-west-3-20261122"
key            = "medical-saas/dev/terraform.tfstate"
region         = "eu-west-3"
dynamodb_table = "medical-saas-tfstate-lock"
encrypt        = true
