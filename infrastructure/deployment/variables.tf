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

# --- References réseau fournies par le module racine ---

variable "vpc_id" {
  description = "ID of the VPC created by the network module"
  type        = string
}

variable "public_subnet_ids" {
  description = "Public subnet IDs (ALB)"
  type        = list(string)
}

variable "private_app_subnet_ids" {
  description = "Private app subnet IDs (ECS tasks and interface endpoints)"
  type        = list(string)
}

variable "private_db_subnet_ids" {
  description = "Private DB subnet IDs (RDS)"
  type        = list(string)
}

variable "private_app_route_table_ids" {
  description = "Private app route table IDs (S3 gateway endpoint)"
  type        = list(string)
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
  description = "CPU units for the backend Fargate task (e.g. 256 = 0.25 vCPU)"
  type        = number
  default     = 256
}

variable "backend_memory" {
  description = "Memory in MB for the backend Fargate task"
  type        = number
  default     = 512
}

variable "frontend_cpu" {
  description = "CPU units for the frontend Fargate task (e.g. 256 = 0.25 vCPU)"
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

variable "app_secret_arn" {
  description = "ARN of the Secrets Manager secret holding the application environment variables"
  type        = string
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
