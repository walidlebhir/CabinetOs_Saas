output "ecs_cluster_name" {
  description = "ECS cluster name used by the CD workflow"
  value       = module.deployment.ecs_cluster_name
}

output "ecs_service_names" {
  description = "ECS service names used by the CD workflow"
  value = {
    backend  = "${var.project_name}-${var.environment}-backend-svc"
    frontend = "${var.project_name}-${var.environment}-frontend-svc"
  }
}

output "github_deploy_role_arn" {
  description = "ARN to store in the GitHub variable AWS_DEPLOY_ROLE_ARN"
  value       = aws_iam_role.github_deploy.arn
}

output "backend_caller_url" {
  description = "Backend origin used by Next.js rewrites and the mobile app"
  value       = "http://${module.deployment.alb_dns_name}:8080"
}

output "vpc_id" {
  description = "ID of the VPC"
  value       = module.network.vpc_id
}

output "alb_dns_name" {
  description = "Public DNS name of the Application Load Balancer"
  value       = module.deployment.alb_dns_name
}

output "rds_endpoint" {
  description = "Endpoint of the private PostgreSQL instance"
  value       = module.deployment.rds_endpoint
}

output "backend_ecr_repository_url" {
  description = "ECR push target for the backend image"
  value       = module.deployment.backend_ecr_repository_url
}

output "frontend_ecr_repository_url" {
  description = "ECR push target for the frontend image"
  value       = module.deployment.frontend_ecr_repository_url
}

output "redis_endpoint" {
  description = "Private Redis endpoint used by the backend (REDIS_HOST)"
  value       = module.deployment.redis_endpoint
}

output "s3_bucket_name" {
  description = "Private bucket for medical documents"
  value       = module.deployment.s3_bucket_name
}

output "s3_endpoint_id" {
  description = "S3 gateway endpoint (no NAT for S3 traffic)"
  value       = module.deployment.s3_endpoint_id
}

output "interface_endpoint_ids" {
  description = "Interface endpoints used by the private ECS tasks"
  value       = module.deployment.interface_endpoint_ids
}
