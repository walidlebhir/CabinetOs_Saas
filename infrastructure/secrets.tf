# --- Secrets applicatifs (source de verite : AWS Secrets Manager) ---
# Ces valeurs ne sont jamais ecrites dans une image Docker, ni dans un .env
# versionne. Elles sont injectees dans la tache ECS via `valueFrom` (ARN).
# Le mot de passe RDS est, lui, genere et gere par AWS (voir deployment/rds.tf).
#
# `uuid()` est utilise pour generer des valeurs fortes sans provider supplementaire.
# `ignore_changes` garantit qu'une valeur deja creee n'est pas regeneree a chaque plan
# (sans cela, tous les tokens JWT seraient invalides a chaque deploy).

resource "aws_secretsmanager_secret" "jwt" {
  name                    = "${var.project_name}-${var.environment}-jwt"
  description             = "JWT signing secret for ${var.project_name} (${var.environment})"
  recovery_window_in_days = 0

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-jwt-secret"
  })
}

resource "aws_secretsmanager_secret_version" "jwt" {
  secret_id     = aws_secretsmanager_secret.jwt.id
  secret_string = base64encode("${uuid()}${uuid()}${uuid()}")

  lifecycle {
    ignore_changes = [secret_string]
  }
}

resource "aws_secretsmanager_secret" "superadmin" {
  name                    = "${var.project_name}-${var.environment}-superadmin"
  description             = "Initial super-admin password for ${var.project_name} (${var.environment})"
  recovery_window_in_days = 0

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-superadmin-secret"
  })
}

resource "aws_secretsmanager_secret_version" "superadmin" {
  secret_id     = aws_secretsmanager_secret.superadmin.id
  secret_string = "${uuid()}${uuid()}"

  lifecycle {
    ignore_changes = [secret_string]
  }
}

resource "aws_secretsmanager_secret" "app" {
  name                    = "${var.project_name}-${var.environment}-app"
  description             = "Application environment variables for ${var.project_name} (${var.environment})"
  recovery_window_in_days = 0

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-app-secrets"
  })
}

resource "aws_secretsmanager_secret_version" "app" {
  secret_id = aws_secretsmanager_secret.app.id

  # Les cles correspondent exactement aux noms des variables d'environnement
  # attendues par application.yml (Spring Boot).
  secret_string = jsonencode({
    JWT_SECRET = aws_secretsmanager_secret_version.jwt.secret_string

    MAIL_HOST     = "smtp.gmail.com"
    MAIL_PORT     = "587"
    MAIL_USERNAME = var.mail_username
    MAIL_PASSWORD = var.mail_password

    # A mettre a false apres la creation du premier compte super-admin :
    # les variables vides desactivent le bootstrap au demarrage suivant.
    SUPERADMIN_BOOTSTRAP_EMAIL    = var.enable_superadmin_bootstrap ? var.superadmin_bootstrap_email : ""
    SUPERADMIN_BOOTSTRAP_PASSWORD = var.enable_superadmin_bootstrap ? aws_secretsmanager_secret_version.superadmin.secret_string : ""
  })
}
