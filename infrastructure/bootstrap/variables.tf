variable "aws_region" {
  description = "AWS region for the state bucket"
  type        = string
  default     = "eu-west-3"
}

variable "project_name" {
  description = "Project name used for tags"
  type        = string
  default     = "medical-saas"
}

variable "environment" {
  description = "Environment used for tags"
  type        = string
  default     = "dev"
}

variable "state_bucket_name" {
  description = "Globally unique name of the S3 bucket storing Terraform state"
  type        = string
  default     = "medical-saas-tfstate-eu-west-3-20261122"
}


variable "lock_table_name" {
  description = "DynamoDB table used for state locking"
  type        = string
  default     = "medical-saas-tfstate-lock"
}
