# --- CloudWatch Log Groups ---

resource "aws_cloudwatch_log_group" "backend" {
  name              = "/ecs/${var.project_name}-${var.environment}-backend"
  retention_in_days = 30

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-backend-logs"
  })
}

resource "aws_cloudwatch_log_group" "frontend" {
  name              = "/ecs/${var.project_name}-${var.environment}-frontend"
  retention_in_days = 30

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-frontend-logs"
  })
}

# --- ECS Cluster ---

resource "aws_ecs_cluster" "main" {
  name = "${var.project_name}-${var.environment}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-cluster"
  })
}

# --- Container definitions ---

locals {
  backend_env = [
    { name = "SPRING_PROFILES_ACTIVE", value = "prod" },
    { name = "SPRING_DATASOURCE_URL", value = "jdbc:postgresql://${aws_db_instance.postgres.address}:${aws_db_instance.postgres.port}/${var.db_name}" },
    { name = "SPRING_DATASOURCE_USERNAME", value = var.db_username },
    { name = "AWS_REGION", value = var.aws_region },
    { name = "S3_MEDICAL_DOCUMENTS_BUCKET", value = aws_s3_bucket.medical_documents.id },
    { name = "S3_ENABLED", value = "true" },
    { name = "REDIS_HOST", value = aws_elasticache_replication_group.redis.primary_endpoint_address },
    { name = "REDIS_PORT", value = "6379" },
    { name = "APP_FRONTEND_URL", value = "http://${aws_lb.main.dns_name}" },
    { name = "UPLOAD_BASE_URL", value = "http://${aws_lb.main.dns_name}" },

    # En production on ne log pas les requetes SQL (donnees patient).
    # Allow initial schema creation only for the development HTTP test.
    { name = "JPA_DDL_AUTO", value = var.environment == "dev" ? "update" : "validate" },
    { name = "JPA_SHOW_SQL", value = "false" },
    { name = "LOG_SQL", value = "info" },
    { name = "JAVA_TOOL_OPTIONS", value = "-XX:MaxRAMPercentage=65.0 -XX:+ExitOnOutOfMemoryError" },
  ]

  # `valueFrom` = ARN du secret : ECS resolva la valeur au demarrage du conteneur.
  # Le suffixe `:cle::` cible une seule entre du JSON du secret.
  backend_secrets = [
    { name = "SPRING_DATASOURCE_PASSWORD", valueFrom = "${aws_db_instance.postgres.master_user_secret[0].secret_arn}:password::" },
    { name = "JWT_SECRET", valueFrom = "${var.app_secret_arn}:JWT_SECRET::" },
    { name = "MAIL_HOST", valueFrom = "${var.app_secret_arn}:MAIL_HOST::" },
    { name = "MAIL_PORT", valueFrom = "${var.app_secret_arn}:MAIL_PORT::" },
    { name = "MAIL_USERNAME", valueFrom = "${var.app_secret_arn}:MAIL_USERNAME::" },
    { name = "MAIL_PASSWORD", valueFrom = "${var.app_secret_arn}:MAIL_PASSWORD::" },
    { name = "REDIS_PASSWORD", valueFrom = aws_secretsmanager_secret.redis.arn },
    { name = "SUPERADMIN_BOOTSTRAP_EMAIL", valueFrom = "${var.app_secret_arn}:SUPERADMIN_BOOTSTRAP_EMAIL::" },
    { name = "SUPERADMIN_BOOTSTRAP_PASSWORD", valueFrom = "${var.app_secret_arn}:SUPERADMIN_BOOTSTRAP_PASSWORD::" },
  ]

  frontend_env = [
    { name = "HOSTNAME", value = "0.0.0.0" },
    { name = "PORT", value = "3000" },
    # Les rewrites Next.js sont evalues au build : la CI passe la meme valeur
    # en build-arg. Cette variable documente la cible pour les logs/runtime.
    { name = "NEXT_PUBLIC_API_BASE_URL", value = "http://${aws_lb.main.dns_name}:8080" },
  ]

  container_definitions = [
    {
      name      = "backend"
      image     = "${aws_ecr_repository.backend.repository_url}:${var.backend_image_tag}"
      essential = true
      portMappings = [
        {
          containerPort = 8080
          hostPort      = 8080
          protocol      = "tcp"
        }
      ]
      environment = local.backend_env
      secrets     = local.backend_secrets
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.backend.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "backend"
        }
      }
      healthCheck = {
        command     = ["CMD-SHELL", "curl -fsS --max-time 8 http://127.0.0.1:8080/actuator/health > /dev/null || exit 1"]
        interval    = 30
        timeout     = 10
        retries     = 3
        startPeriod = 240
      }
    },
    {
      name      = "frontend"
      image     = "${aws_ecr_repository.frontend.repository_url}:${var.frontend_image_tag}"
      essential = true
      portMappings = [
        {
          containerPort = 3000
          hostPort      = 3000
          protocol      = "tcp"
        }
      ]
      environment = local.frontend_env
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.frontend.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "frontend"
        }
      }
      healthCheck = {
        command     = ["CMD-SHELL", "curl -fsS --max-time 8 http://127.0.0.1:3000 > /dev/null || exit 1"]
        interval    = 30
        timeout     = 10
        retries     = 3
        startPeriod = 60
      }
    },
  ]
}

# --- Task Definitions ---

resource "aws_ecs_task_definition" "backend" {
  family                   = "${var.project_name}-${var.environment}-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.backend_cpu
  memory                   = var.backend_memory

  execution_role_arn = aws_iam_role.ecs_execution.arn
  task_role_arn      = aws_iam_role.ecs_task.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([local.container_definitions[0]])

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-backend-task"
  })
}

resource "aws_ecs_task_definition" "frontend" {
  family                   = "${var.project_name}-${var.environment}-frontend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.frontend_cpu
  memory                   = var.frontend_memory

  execution_role_arn = aws_iam_role.ecs_execution.arn
  task_role_arn      = aws_iam_role.ecs_task.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([local.container_definitions[1]])

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-frontend-task"
  })
}

# --- Services ---

resource "aws_ecs_service" "backend" {
  name            = "${var.project_name}-${var.environment}-backend-svc"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = var.backend_desired_count
  launch_type     = "FARGATE"
  # Dev test: permit retiring unhealthy tasks; retain availability elsewhere.
  deployment_minimum_healthy_percent = var.environment == "dev" ? 0 : 100
  deployment_maximum_percent         = 200
  health_check_grace_period_seconds  = 300

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  network_configuration {
    subnets          = var.private_app_subnet_ids
    security_groups  = [aws_security_group.app.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "backend"
    container_port   = 8080
  }

  depends_on = [
    aws_lb_listener.http,
    aws_lb_listener.backend_direct,
    aws_iam_role_policy_attachment.ecs_execution_cr_read,
    aws_iam_role_policy_attachment.ecs_execution_secrets,
    aws_iam_role_policy_attachment.ecs_task_medical_documents,
    aws_elasticache_replication_group.redis,
    # Les endpoints doivent exister avant le premier pull d'image ECR.
    aws_vpc_endpoint.s3,
    aws_vpc_endpoint.interface,
  ]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-backend-svc"
  })
}

resource "aws_ecs_service" "frontend" {
  name            = "${var.project_name}-${var.environment}-frontend-svc"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.frontend.arn
  desired_count   = var.frontend_desired_count
  launch_type     = "FARGATE"
  # Dev test: permit retiring unhealthy tasks; retain availability elsewhere.
  deployment_minimum_healthy_percent = var.environment == "dev" ? 0 : 100
  deployment_maximum_percent         = 200
  health_check_grace_period_seconds  = 300

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  network_configuration {
    subnets          = var.private_app_subnet_ids
    security_groups  = [aws_security_group.app.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.frontend.arn
    container_name   = "frontend"
    container_port   = 3000
  }

  depends_on = [
    aws_lb_listener.http,
    aws_iam_role_policy_attachment.ecs_execution_cr_read,
    aws_iam_role_policy_attachment.ecs_execution_secrets,
    aws_iam_role_policy_attachment.ecs_task_medical_documents,
    aws_elasticache_replication_group.redis,
    # Les endpoints doivent exister avant le premier pull d'image ECR.
    aws_vpc_endpoint.s3,
    aws_vpc_endpoint.interface,
  ]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-frontend-svc"
  })
}