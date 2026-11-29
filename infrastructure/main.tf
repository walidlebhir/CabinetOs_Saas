# Point d'entrée unique : `terraform plan` depuis ce dossier crée le réseau
# ET le déploiement (ECS, ALB, RDS, S3, endpoints, IAM).

terraform {
  required_version = ">= 1.6.0"

  # Le bucket et la table de verrou sont crees une fois par bootstrap/ :
  # voir README.md. `terraform init -reconfigure -backend-config backend.hcl`
  # (espace obligatoire sous PowerShell avec Terraform 1.15).
  backend "s3" {}

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

locals {
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# --- Réseau : VPC, sous-réseaux, IGW, NAT gateway unique ---
#deployement d'infrastructure reseau

module "network" {
  source = "./network"

  aws_region   = var.aws_region
  vpc_cidr     = var.vpc_cidr
  project_name = var.project_name
  environment  = var.environment
}


# --- Déploiement : ECS Fargate, ALB, RDS, S3, VPC endpoints, IAM ---
#deployement des services pour notre application

module "deployment" {
  source = "./deployment"

  providers = {
    aws = aws
  }

  aws_region   = var.aws_region
  project_name = var.project_name
  environment  = var.environment

  vpc_id                      = module.network.vpc_id
  public_subnet_ids           = module.network.public_subnet_ids
  private_app_subnet_ids      = module.network.private_app_subnet_ids
  private_db_subnet_ids       = module.network.private_db_subnet_ids
  private_app_route_table_ids = module.network.private_app_route_table_ids

  backend_image_tag  = var.backend_image_tag
  frontend_image_tag = var.frontend_image_tag
  backend_cpu        = var.backend_cpu
  backend_memory     = var.backend_memory
  frontend_cpu       = var.frontend_cpu
  frontend_memory    = var.frontend_memory

  backend_desired_count  = var.backend_desired_count
  frontend_desired_count = var.frontend_desired_count

  app_secret_arn             = aws_secretsmanager_secret.app.arn
  db_instance_class          = var.db_instance_class
  db_engine_version          = var.db_engine_version
  db_name                    = var.db_name
  db_username                = var.db_username
  backup_retention_period    = var.backup_retention_period
  enable_multi_az            = var.enable_multi_az
  enable_deletion_protection = var.enable_deletion_protection
  s3_bucket_name             = var.s3_bucket_name
}
