# --- ElastiCache Redis (obligatoire : CachingConfig exige un RedisConnectionFactory) ---

resource "aws_security_group" "redis" {
  name        = "${var.project_name}-${var.environment}-redis-sg"
  description = "Redis access from the ECS tasks only"
  vpc_id      = var.vpc_id

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-redis-sg"
  })
}

resource "aws_vpc_security_group_ingress_rule" "redis_from_app" {
  security_group_id            = aws_security_group.redis.id
  description                  = "Redis from ECS tasks"
  from_port                    = 6379
  to_port                      = 6379
  ip_protocol                  = "tcp"
  referenced_security_group_id = aws_security_group.app.id
}

resource "aws_vpc_security_group_egress_rule" "redis_egress_all" {
  security_group_id = aws_security_group.redis.id
  description       = "Allow all outbound traffic"
  from_port         = 0
  to_port           = 65535
  ip_protocol       = "tcp"
  cidr_ipv4         = "0.0.0.0/0"
}

resource "aws_elasticache_subnet_group" "main" {
  name       = "${var.project_name}-${var.environment}-redis-subnets"
  subnet_ids = var.private_app_subnet_ids

  tags = local.common_tags
}

# Le token est genere une fois et conserve dans Secrets Manager.
resource "aws_secretsmanager_secret" "redis" {
  name                    = "${var.project_name}-${var.environment}-redis"
  description             = "ElastiCache Redis AUTH token"
  recovery_window_in_days = 0

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-redis-token"
  })
}

resource "aws_secretsmanager_secret_version" "redis" {
  secret_id     = aws_secretsmanager_secret.redis.id
  secret_string = "${uuid()}${uuid()}" # 72 chars, caractères autorisés par ElastiCache

  lifecycle {
    ignore_changes = [secret_string]
  }
}

# Lecture differee jusqu'au apply : le secret est cree dans le meme apply.
data "aws_secretsmanager_secret_version" "redis" {
  secret_id  = aws_secretsmanager_secret.redis.id
  depends_on = [aws_secretsmanager_secret_version.redis]
}

resource "aws_elasticache_replication_group" "redis" {
  replication_group_id = "${var.project_name}-${var.environment}-redis"
  description          = "Redis cache for ${var.project_name} (${var.environment})"

  engine             = "redis"
  node_type          = "cache.t3.micro"
  num_cache_clusters = 1
  port               = 6379

  subnet_group_name  = aws_elasticache_subnet_group.main.name
  security_group_ids = [aws_security_group.redis.id]

  at_rest_encryption_enabled = true
  transit_encryption_enabled = true
  auth_token                 = data.aws_secretsmanager_secret_version.redis.secret_string
  automatic_failover_enabled = false
  multi_az_enabled           = false

  apply_immediately = true

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-redis"
  })
}
