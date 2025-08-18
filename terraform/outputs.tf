# =====================================================
# GoldenCity - Terraform Outputs
# Infrastructure resource information
# =====================================================

output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.goldencity_vpc.id
}

output "public_subnet_ids" {
  description = "IDs of the public subnets"
  value       = aws_subnet.goldencity_public_subnets[*].id
}

output "private_subnet_ids" {
  description = "IDs of the private subnets"
  value       = aws_subnet.goldencity_private_subnets[*].id
}

output "security_group_id" {
  description = "ID of the application security group"
  value       = aws_security_group.goldencity_app_sg.id
}

output "load_balancer_dns" {
  description = "DNS name of the load balancer"
  value       = aws_lb.goldencity_alb.dns_name
}

output "load_balancer_zone_id" {
  description = "Zone ID of the load balancer"
  value       = aws_lb.goldencity_alb.zone_id
}

output "auto_scaling_group_arn" {
  description = "ARN of the Auto Scaling Group"
  value       = aws_autoscaling_group.goldencity_asg.arn
}

output "launch_template_id" {
  description = "ID of the launch template"
  value       = aws_launch_template.goldencity_lt.id
}

output "application_url" {
  description = "URL to access the GoldenCity application"
  value       = "http://${aws_lb.goldencity_alb.dns_name}"
}

# Monitoring endpoints
output "prometheus_url" {
  description = "URL to access Prometheus monitoring"
  value       = "http://${aws_lb.goldencity_alb.dns_name}:9090"
}

# Infrastructure summary
output "infrastructure_summary" {
  description = "Summary of deployed infrastructure"
  value = {
    environment         = var.environment
    region             = var.aws_region
    vpc_cidr           = var.vpc_cidr
    public_subnets     = length(aws_subnet.goldencity_public_subnets)
    private_subnets    = length(aws_subnet.goldencity_private_subnets)
    instance_type      = var.instance_type
    min_instances      = var.min_instances
    max_instances      = var.max_instances
    desired_instances  = var.desired_instances
    load_balancer_dns  = aws_lb.goldencity_alb.dns_name
  }
}

# Cost estimation helper
output "estimated_monthly_cost" {
  description = "Estimated monthly cost breakdown (approximate)"
  value = {
    ec2_instances = "~$${var.desired_instances * (var.instance_type == "t3.micro" ? 8.5 : var.instance_type == "t3.small" ? 17 : var.instance_type == "t3.medium" ? 34 : 68)}"
    load_balancer = "~$16.43"
    data_transfer = "~$10-50 (depends on usage)"
    total_estimate = "~$${var.desired_instances * (var.instance_type == "t3.micro" ? 8.5 : var.instance_type == "t3.small" ? 17 : var.instance_type == "t3.medium" ? 34 : 68) + 16.43 + 30}"
  }
}
