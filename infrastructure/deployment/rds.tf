# --- DB Subnet Group ---

resource "aws_db_subnet_group" "main" {
  name       = "${var.project_name}-${var.environment}-db-subnet-group"
  subnet_ids = var.private_db_subnet_ids

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-db-subnet-group"
  })
}

# --- RDS PostgreSQL ---

resource "aws_db_instance" "postgres" {
  identifier = "${var.project_name}-${var.environment}-rds"
  db_name    = var.db_name
  username   = var.db_username

  # AWS genere le mot de passe (32 caracteres), le stocke dans Secrets Manager
  # et le fait tourner. Aucun mot de passe dans les variables Terraform/le state.
  manage_master_user_password = true
  engine                      = "postgres"
  engine_version              = var.db_engine_version
  instance_class              = var.db_instance_class

  allocated_storage     = 20
  max_allocated_storage = 100

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]

  multi_az            = var.enable_multi_az
  publicly_accessible = false

  # AWS free tier limite la retention a 1 jour. Ajuster apres upgrade du compte.
  backup_retention_period = var.backup_retention_period
  backup_window           = "03:00-04:00"
  maintenance_window      = "sun:04:00-sun:05:00"

  storage_encrypted         = true
  deletion_protection       = var.enable_deletion_protection
  skip_final_snapshot       = false
  final_snapshot_identifier = "${var.project_name}-${var.environment}-rds-final-${formatdate("YYYYMMDDhhmmss", timestamp())}"

  # Le nom unique est fixe a la creation, sans diff a chaque plan.
  lifecycle {
    ignore_changes = [final_snapshot_identifier]
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-rds"
  })
}
