# --- Private S3 bucket for medical documents ---

data "aws_caller_identity" "current" {}

# S3 bucket names are global. When no explicit name is given, the AWS account
# id makes it unique without hard-coding a suffix in the repository.
locals {
  medical_documents_bucket_name = var.s3_bucket_name != "" ? var.s3_bucket_name : "${var.project_name}-${var.environment}-documents-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket" "medical_documents" {
  bucket        = local.medical_documents_bucket_name
  force_destroy = false

  tags = merge(local.common_tags, {
    Name = local.medical_documents_bucket_name
  })
}

resource "aws_s3_bucket_public_access_block" "medical_documents" {
  bucket = aws_s3_bucket.medical_documents.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "medical_documents" {
  bucket = aws_s3_bucket.medical_documents.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "medical_documents" {
  bucket = aws_s3_bucket.medical_documents.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}
