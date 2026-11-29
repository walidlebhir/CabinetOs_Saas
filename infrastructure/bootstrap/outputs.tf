output "state_bucket_name" {
  description = "Value to use as `bucket` in backend.hcl"
  value       = aws_s3_bucket.state.id
}

output "lock_table_name" {
  description = "Value to use as `dynamodb_table` in backend.hcl"
  value       = aws_dynamodb_table.state_lock.name
}
