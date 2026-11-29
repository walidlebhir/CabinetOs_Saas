# --- Authentification GitHub Actions -> AWS (OIDC, sans cle statique) ---
# La toute premiere execution de ce module doit etre faite manuellement avec
# des identifiants admin : c'est Terraform qui cree le role que la CI utilisera
# ensuite. Recuperer le ARN avec `terraform output -raw github_deploy_role_arn`
# et le stocker dans la variable GitHub `AWS_DEPLOY_ROLE_ARN`.

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
  thumbprint_list = [
    "6938fd4d98bab03faadb97b34396831e3780aea1",
    "1c58a3a8518e8759bf005b30d11c06c3bc7ec37d",
  ]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-github-oidc"
  })
}

# GitHub's OIDC subject includes immutable owner/repository IDs for this repo.
# Match the subject actually issued, without widening access to other repos.
locals {
  github_oidc_repository_subject = "repo:${split("/", var.github_repository)[0]}@${var.github_repository_owner_id}/${split("/", var.github_repository)[1]}@${var.github_repository_id}"
}

resource "aws_iam_role" "github_deploy" {
  name        = "${var.project_name}-${var.environment}-github-deploy"
  description = "Role assumed by GitHub Actions to deploy ${var.project_name}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Federated = aws_iam_openid_connect_provider.github.arn
        }
        Action = "sts:AssumeRoleWithWebIdentity"
        Condition = {
          StringEquals = {
            "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          }
          StringLike = {
            "token.actions.githubusercontent.com:sub" = [
              "${local.github_oidc_repository_subject}:ref:refs/heads/${var.github_branch}",
              "${local.github_oidc_repository_subject}:environment:*",
            ]
          }
        }
      }
    ]
  })

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-github-deploy"
  })
}

# Permissions necessaires a `terraform apply` et au rafraichissement ECS.
# Les actions ECR de push sont ajoutees via la policy du module deployment.
resource "aws_iam_policy" "github_deploy" {
  name        = "${var.project_name}-${var.environment}-github-deploy"
  description = "Permissions used by the GitHub Actions deployment workflow"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "application-autoscaling:*",
          "cloudwatch:*",
          "ec2:*",
          "ecr:*",
          "ecs:*",
          "elasticloadbalancing:*",
          "iam:*",
          "kms:*",
          "logs:*",
          "rds:*",
          "route53:*",
          "s3:*",
          "secretsmanager:*",
          "dynamodb:*",
          "sts:GetCallerIdentity",
          # Read-only refresh of the existing Redis resources during terraform plan.
          "elasticache:DescribeReplicationGroups",
          "elasticache:DescribeCacheClusters",
          "elasticache:DescribeCacheSubnetGroups",
          "elasticache:ListTagsForResource"
        ]
        Resource = "*"
      }
    ]
  })

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-github-deploy-policy"
  })
}

resource "aws_iam_role_policy_attachment" "github_deploy" {
  role       = aws_iam_role.github_deploy.name
  policy_arn = aws_iam_policy.github_deploy.arn
}

resource "aws_iam_role_policy_attachment" "github_deploy_ecr_push" {
  role       = aws_iam_role.github_deploy.name
  policy_arn = module.deployment.ecr_push_policy_arn
}
