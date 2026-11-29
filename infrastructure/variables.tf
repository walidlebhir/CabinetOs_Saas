variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "eu-west-3"
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "project_name" {
  description = "Project name used for resource naming and tagging"
  type        = string
  default     = "medical-saas"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "backend_image_tag" {
  description = "Image tag to deploy for the Spring Boot backend"
  type        = string
  default     = "latest"
}

variable "frontend_image_tag" {
  description = "Image tag to deploy for the Next.js frontend"
  type        = string
  default     = "latest"
}

variable "backend_cpu" {
  description = "CPU units for the backend Fargate task (256 = 0.25 vCPU)"
  type        = number
  default     = 256
}

variable "backend_memory" {
  description = "Memory in MB for the backend Fargate task"
  type        = number
  default     = 512
}

variable "frontend_cpu" {
  description = "CPU units for the frontend Fargate task (256 = 0.25 vCPU)"
  type        = number
  default     = 256
}

variable "frontend_memory" {
  description = "Memory in MB for the frontend Fargate task"
  type        = number
  default     = 512
}

variable "backend_desired_count" {
  description = "Desired number of backend Fargate tasks"
  type        = number
  default     = 1
}

variable "frontend_desired_count" {
  description = "Desired number of frontend Fargate tasks"
  type        = number
  default     = 1
}

variable "db_instance_class" {
  description = "RDS instance class"
  type        = string
  default     = "db.t3.micro"
}

variable "db_name" {
  description = "Name of the PostgreSQL database"
  type        = string
  default     = "medical_saas"
}

variable "db_username" {
  description = "Master username for the PostgreSQL database"
  type        = string
  default     = "medical_admin"
}

# --- Secrets applicatifs injectes dans Secrets Manager par Terraform ---

variable "mail_username" {
  description = "SMTP username (GitHub secret MAIL_USERNAME in the pipeline)"
  type        = string
  default     = ""
  sensitive   = true
}

variable "mail_password" {
  description = "SMTP password (GitHub secret MAIL_PASSWORD in the pipeline)"
  type        = string
  default     = ""
  sensitive   = true
}

variable "superadmin_bootstrap_email" {
  description = "Email of the first super-admin created at startup"
  type        = string
  default     = "admin@gmail.com"
}

variable "enable_superadmin_bootstrap" {
  description = "Set to false after the first super-admin has been created"
  type        = bool
  default     = true
}

# --- GitHub OIDC : aucun secret AWS statique dans la CI ---

variable "github_repository" {
  description = "GitHub repository allowed to assume the deploy role (owner/repo)"
  type        = string
  default     = "walidlebhir/CabinetOs_Saas"
}

variable "github_branch" {
  description = "Branch allowed to deploy automatically"
  type        = string
  default     = "main"
}

variable "db_engine_version" {
  description = "PostgreSQL engine version. Use the major version only (e.g. 16) so AWS picks the latest available minor."
  type        = string
  default     = "16"
}

variable "backup_retention_period" {
  description = "RDS backup retention in days (AWS free tier maximum is 1)"
  type        = number
  default     = 1
}

variable "enable_multi_az" {
  description = "Enable Multi-AZ deployment for RDS"
  type        = bool
  default     = false
}

variable "enable_deletion_protection" {
  description = "Enable deletion protection on RDS"
  type        = bool
  default     = false
}

variable "s3_bucket_name" {
  description = "Name of the private S3 bucket for medical documents (empty = unique name based on the AWS account id)"
  type        = string
  default     = ""
}

# Immutable IDs observed in the GitHub OIDC subject (CloudTrail).
variable "github_repository_owner_id" {
  description = "Immutable GitHub repository owner ID used in the OIDC subject"
  type        = string
  default     = "177080456"
}

variable "github_repository_id" {
  description = "Immutable GitHub repository ID used in the OIDC subject"
  type        = string
  default     = "1333645033"
}
