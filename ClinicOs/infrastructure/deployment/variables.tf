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

variable "db_password_secret_arn" {
  description = "ARN of the Secrets Manager secret holding the DB password (optional; if empty the env var is not injected)"
  type        = string
  default     = ""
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

variable "db_password" {
  description = "Master password for the PostgreSQL database. Must be provided at runtime (never stored in Git)."
  type        = string
  sensitive   = true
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
  description = "Name of the private S3 bucket for medical documents"
  type        = string
  default     = "medical-saas-medical-documents"
}
