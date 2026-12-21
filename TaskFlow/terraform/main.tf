# TaskFlow - Main Infrastructure

# --------------------------------------------------
# 1. VPC
# --------------------------------------------------

resource "aws_vpc" "taskflow_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name        = "taskflow-vpc"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

# --------------------------------------------------
# 2. Public Subnets
# --------------------------------------------------

resource "aws_subnet" "public_a" {
  vpc_id                  = aws_vpc.taskflow_vpc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "ap-south-1a"
  map_public_ip_on_launch = true

  tags = {
    Name        = "taskflow-public-subnet-a"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "public"
  }
}

resource "aws_subnet" "public_b" {
  vpc_id                  = aws_vpc.taskflow_vpc.id
  cidr_block              = "10.0.2.0/24"
  availability_zone       = "ap-south-1b"
  map_public_ip_on_launch = true

  tags = {
    Name        = "taskflow-public-subnet-b"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "public"
  }
}

# --------------------------------------------------
# 3. Private Application Subnets
# --------------------------------------------------

resource "aws_subnet" "private_app_a" {
  vpc_id            = aws_vpc.taskflow_vpc.id
  cidr_block        = "10.0.11.0/24"
  availability_zone = "ap-south-1a"

  tags = {
    Name        = "taskflow-private-app-subnet-a"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-app"
  }
}

resource "aws_subnet" "private_app_b" {
  vpc_id            = aws_vpc.taskflow_vpc.id
  cidr_block        = "10.0.12.0/24"
  availability_zone = "ap-south-1b"

  tags = {
    Name        = "taskflow-private-app-subnet-b"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-app"
  }
}

# --------------------------------------------------
# 4. Private Database Subnets
# --------------------------------------------------

resource "aws_subnet" "private_db_a" {
  vpc_id            = aws_vpc.taskflow_vpc.id
  cidr_block        = "10.0.21.0/24"
  availability_zone = "ap-south-1a"

  tags = {
    Name        = "taskflow-private-db-subnet-a"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-db"
  }
}

resource "aws_subnet" "private_db_b" {
  vpc_id            = aws_vpc.taskflow_vpc.id
  cidr_block        = "10.0.22.0/24"
  availability_zone = "ap-south-1b"

  tags = {
    Name        = "taskflow-private-db-subnet-b"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-db"
  }
}

# --------------------------------------------------
# 5. Internet Gateway
# --------------------------------------------------

resource "aws_internet_gateway" "taskflow_igw" {
  vpc_id = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-igw"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

# --------------------------------------------------
# 6. Public Route Table
# --------------------------------------------------

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-public-rt"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "public"
  }
}


# --------------------------------------------------
# 7. Private Application Route Table
# --------------------------------------------------

resource "aws_route_table" "private_app" {
  vpc_id = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-private-app-rt"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-app"
  }
}

# --------------------------------------------------
# 8. Private Database Route Table
# --------------------------------------------------

resource "aws_route_table" "private_db" {
  vpc_id = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-private-db-rt"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-db"
  }
}

# --------------------------------------------------
# 9. Public Internet Route
# --------------------------------------------------

resource "aws_route" "public_internet" {
  route_table_id         = aws_route_table.public.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.taskflow_igw.id
}

# --------------------------------------------------
# 10. Public Subnet Associations
# --------------------------------------------------

resource "aws_route_table_association" "public_a" {
  subnet_id      = aws_subnet.public_a.id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "public_b" {
  subnet_id      = aws_subnet.public_b.id
  route_table_id = aws_route_table.public.id
}

# --------------------------------------------------
# 11. Private Application Subnet Associations
# --------------------------------------------------

resource "aws_route_table_association" "private_app_a" {
  subnet_id      = aws_subnet.private_app_a.id
  route_table_id = aws_route_table.private_app.id
}

resource "aws_route_table_association" "private_app_b" {
  subnet_id      = aws_subnet.private_app_b.id
  route_table_id = aws_route_table.private_app.id
}

# --------------------------------------------------
# 12. Private Database Subnet Associations
# --------------------------------------------------

resource "aws_route_table_association" "private_db_a" {
  subnet_id      = aws_subnet.private_db_a.id
  route_table_id = aws_route_table.private_db.id
}

resource "aws_route_table_association" "private_db_b" {
  subnet_id      = aws_subnet.private_db_b.id
  route_table_id = aws_route_table.private_db.id
}


# --------------------------------------------------
# 13. Application Load Balancer Security Group
# --------------------------------------------------

resource "aws_security_group" "alb_sg" {
  name        = "taskflow-alb-sg"
  description = "Security group for TaskFlow Application Load Balancer"
  vpc_id      = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-alb-sg"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "public"
  }
}

# --------------------------------------------------
# 14. ECS Security Group
# --------------------------------------------------

resource "aws_security_group" "ecs_sg" {
  name        = "taskflow-ecs-sg"
  description = "Security group for TaskFlow ECS application tasks"
  vpc_id      = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-ecs-sg"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-app"
  }
}

# --------------------------------------------------
# 15. RDS Security Group
# --------------------------------------------------

resource "aws_security_group" "rds_sg" {
  name        = "taskflow-rds-sg"
  description = "Security group for TaskFlow PostgreSQL database"
  vpc_id      = aws_vpc.taskflow_vpc.id

  tags = {
    Name        = "taskflow-rds-sg"
    Environment = "development"
    Project     = "TaskFlow"
    Tier        = "private-db"
  }
}

# --------------------------------------------------
# 16. ALB Inbound Rules
# --------------------------------------------------

resource "aws_vpc_security_group_ingress_rule" "alb_http" {
  security_group_id = aws_security_group.alb_sg.id
  description       = "Allow public HTTP traffic"
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 80
  to_port           = 80
  ip_protocol       = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "alb_https" {
  security_group_id = aws_security_group.alb_sg.id
  description       = "Allow public HTTPS traffic"
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 443
  to_port           = 443
  ip_protocol       = "tcp"
}

# --------------------------------------------------
# 17. ALB Outbound Rules
# --------------------------------------------------

resource "aws_vpc_security_group_egress_rule" "alb_to_frontend" {
  security_group_id            = aws_security_group.alb_sg.id
  description                  = "Allow ALB traffic to Next.js frontend"
  referenced_security_group_id = aws_security_group.ecs_sg.id
  from_port                    = 3000
  to_port                      = 3000
  ip_protocol                  = "tcp"
}

resource "aws_vpc_security_group_egress_rule" "alb_to_backend" {
  security_group_id            = aws_security_group.alb_sg.id
  description                  = "Allow ALB traffic to Flask backend"
  referenced_security_group_id = aws_security_group.ecs_sg.id
  from_port                    = 5000
  to_port                      = 5000
  ip_protocol                  = "tcp"
}

# --------------------------------------------------
# 18. ECS Inbound Rules
# --------------------------------------------------

resource "aws_vpc_security_group_ingress_rule" "ecs_frontend" {
  security_group_id            = aws_security_group.ecs_sg.id
  description                  = "Allow frontend traffic from ALB"
  referenced_security_group_id = aws_security_group.alb_sg.id
  from_port                    = 3000
  to_port                      = 3000
  ip_protocol                  = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "ecs_backend" {
  security_group_id            = aws_security_group.ecs_sg.id
  description                  = "Allow backend traffic from ALB"
  referenced_security_group_id = aws_security_group.alb_sg.id
  from_port                    = 5000
  to_port                      = 5000
  ip_protocol                  = "tcp"
}

# --------------------------------------------------
# 19. ECS Outbound Rule
# --------------------------------------------------

resource "aws_vpc_security_group_egress_rule" "ecs_outbound" {
  security_group_id = aws_security_group.ecs_sg.id
  description       = "Allow ECS tasks to access required external services"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

# --------------------------------------------------
# 20. RDS Inbound Rule
# --------------------------------------------------

resource "aws_vpc_security_group_ingress_rule" "rds_postgres" {
  security_group_id            = aws_security_group.rds_sg.id
  description                  = "Allow PostgreSQL traffic from ECS tasks only"
  referenced_security_group_id = aws_security_group.ecs_sg.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}


# --------------------------------------------------
# 21. Application Load Balancer
# --------------------------------------------------

resource "aws_lb" "taskflow_alb" {
  name               = "taskflow-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb_sg.id]

  subnets = [
    aws_subnet.public_a.id,
    aws_subnet.public_b.id
  ]

  enable_deletion_protection = false

  tags = {
    Name        = "taskflow-alb"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

# --------------------------------------------------
# 22. Frontend Target Group
# --------------------------------------------------

resource "aws_lb_target_group" "frontend_tg" {
  name        = "taskflow-frontend-tg"
  port        = 3000
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = aws_vpc.taskflow_vpc.id

  health_check {
    enabled             = true
    path                = "/"
    protocol            = "HTTP"
    matcher             = "200"
    interval            = 30
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }

  tags = {
    Name        = "taskflow-frontend-tg"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

# --------------------------------------------------
# 23. Backend Target Group
# --------------------------------------------------

resource "aws_lb_target_group" "backend_tg" {
  name        = "taskflow-backend-tg"
  port        = 5000
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = aws_vpc.taskflow_vpc.id

  health_check {
    enabled             = true
    path                = "/api/health"
    protocol            = "HTTP"
    matcher             = "200"
    interval            = 30
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }

  tags = {
    Name        = "taskflow-backend-tg"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

# --------------------------------------------------
# 24. HTTP Listener
# --------------------------------------------------

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.taskflow_alb.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.frontend_tg.arn
  }
}

# --------------------------------------------------
# 25. Backend API Routing Rule
# --------------------------------------------------

resource "aws_lb_listener_rule" "backend_api" {
  listener_arn = aws_lb_listener.http.arn
  priority     = 100

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.backend_tg.arn
  }

  condition {
    path_pattern {
      values = ["/api/*"]
    }
  }
}

resource "aws_db_subnet_group" "taskflow_db_subnet_group" {
  name = "taskflow-db-subnet-group"

  subnet_ids = [
    aws_subnet.private_db_a.id,
    aws_subnet.private_db_b.id
  ]

  tags = {
    Name        = "taskflow-db-subnet-group"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

resource "aws_db_parameter_group" "taskflow_postgres" {
  name   = "taskflow-postgres-params"
  family = "postgres16"

  description = "TaskFlow PostgreSQL parameter group"

  tags = {
    Name        = "taskflow-postgres-params"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

resource "aws_ecs_cluster" "taskflow_cluster" {
  name = "taskflow-cluster"

  setting {
    name  = "containerInsights"
    value = "disabled"
  }

  tags = {
    Name        = "taskflow-cluster"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

resource "aws_iam_role" "ecs_task_execution_role" {
  name = "taskflow-ecs-task-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Effect = "Allow"

      Principal = {
        Service = "ecs-tasks.amazonaws.com"
      }

      Action = "sts:AssumeRole"
    }]
  })

  tags = {
    Name        = "taskflow-ecs-task-execution-role"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

resource "aws_iam_role_policy_attachment" "ecs_task_execution_policy" {
  role = aws_iam_role.ecs_task_execution_role.name

  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}


resource "aws_iam_role_policy" "ecs_secrets_access" {
  name = "taskflow-ecs-secrets-access"
  role = aws_iam_role.ecs_task_execution_role.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue"
        ]
        Resource = aws_db_instance.taskflow_postgres.master_user_secret[0].secret_arn
      }
    ]
  })
}


resource "aws_cloudwatch_log_group" "frontend" {
  name              = "/ecs/taskflow/frontend"
  retention_in_days = 7

  tags = {
    Name        = "taskflow-frontend-logs"
    Environment = "development"
    Project     = "TaskFlow"
  }
}

resource "aws_cloudwatch_log_group" "backend" {
  name              = "/ecs/taskflow/backend"
  retention_in_days = 7

  tags = {
    Name        = "taskflow-backend-logs"
    Environment = "development"
    Project     = "TaskFlow"
  }
}


# --------------------------------------------------
# Amazon ECR Repositories
# --------------------------------------------------

resource "aws_ecr_repository" "taskflow" {
  for_each = toset([
    "taskflow-frontend",
    "taskflow-backend"
  ])

  name                 = each.value
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "AES256"
  }

  tags = {
    Project     = "TaskFlow"
    Environment = "Learning"
    ManagedBy   = "Terraform"
  }
}


# --------------------------------------------------
# Amazon RDS PostgreSQL Database Instance
# --------------------------------------------------

resource "aws_db_instance" "taskflow_postgres" {
  identifier = "taskflow-postgres-db"

  engine         = "postgres"
  engine_version = "16"
  instance_class = "db.t4g.micro"

  allocated_storage = 20
  storage_type      = "gp3"
  storage_encrypted = true

  db_name  = "taskflow_db"
  username = "taskflow_admin"
  port     = 5432

  manage_master_user_password = true

  db_subnet_group_name   = aws_db_subnet_group.taskflow_db_subnet_group.name
  parameter_group_name   = aws_db_parameter_group.taskflow_postgres.name
  vpc_security_group_ids = [aws_security_group.rds_sg.id]

  publicly_accessible = false
  multi_az            = false

  backup_retention_period    = 1
  auto_minor_version_upgrade = true
  apply_immediately          = true

  deletion_protection = false
  skip_final_snapshot = true

  copy_tags_to_snapshot = true

  tags = {
    Name        = "taskflow-postgres-db"
    Environment = "development"
    Project     = "TaskFlow"
    ManagedBy   = "Terraform"
  }
}

# --------------------------------------------------
# ECS Task Definition - Frontend
# --------------------------------------------------

resource "aws_ecs_task_definition" "frontend" {
  family                   = "taskflow-frontend"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"

  cpu    = 256
  memory = 512

  execution_role_arn = aws_iam_role.ecs_task_execution_role.arn

  container_definitions = jsonencode([
    {
      name      = "taskflow-frontend"
      image     = "${aws_ecr_repository.taskflow["taskflow-frontend"].repository_url}:latest"
      essential = true

      portMappings = [
        {
          containerPort = 3000
          hostPort      = 3000
          protocol      = "tcp"
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"

        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.frontend.name
          "awslogs-region"        = "ap-south-1"
          "awslogs-stream-prefix" = "frontend"
        }
      }
    }
  ])

  tags = {
    Name        = "taskflow-frontend-task"
    Environment = "development"
    Project     = "TaskFlow"
  }
}


# --------------------------------------------------
# ECS Task Definition - Backend
# --------------------------------------------------

resource "aws_ecs_task_definition" "backend" {
  family                   = "taskflow-backend"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"

  cpu    = 256
  memory = 512

  execution_role_arn = aws_iam_role.ecs_task_execution_role.arn

  container_definitions = jsonencode([
    {
      name      = "taskflow-backend"
      image     = "${aws_ecr_repository.taskflow["taskflow-backend"].repository_url}:latest"
      essential = true

      portMappings = [
        {
          containerPort = 5000
          hostPort      = 5000
          protocol      = "tcp"
        }
      ]

      environment = [
        {
          name  = "DB_HOST"
          value = aws_db_instance.taskflow_postgres.address
        },
        {
          name  = "DB_NAME"
          value = "taskflow_db"
        },
        {
          name  = "DB_PORT"
          value = "5432"
        }
      ]

      secrets = [
        {
          name      = "DB_USER"
          valueFrom = "${aws_db_instance.taskflow_postgres.master_user_secret[0].secret_arn}:username::"
        },
        {
          name      = "DB_PASSWORD"
          valueFrom = "${aws_db_instance.taskflow_postgres.master_user_secret[0].secret_arn}:password::"
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"

        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.backend.name
          "awslogs-region"        = "ap-south-1"
          "awslogs-stream-prefix" = "backend"
        }
      }
    }
  ])

  depends_on = [
    aws_iam_role_policy.ecs_secrets_access
  ]

  tags = {
    Name        = "taskflow-backend-task"
    Environment = "development"
    Project     = "TaskFlow"
  }
}


# --------------------------------------------------
# ECS Service - Frontend
# --------------------------------------------------

resource "aws_ecs_service" "frontend" {
  name            = "taskflow-frontend-service"
  cluster         = aws_ecs_cluster.taskflow_cluster.id
  task_definition = aws_ecs_task_definition.frontend.arn
  launch_type     = "FARGATE"

  desired_count = 1

  deployment_maximum_percent         = 200
  deployment_minimum_healthy_percent = 100

  health_check_grace_period_seconds = 60

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  network_configuration {
    subnets = [
      aws_subnet.public_a.id,
      aws_subnet.public_b.id
    ]

    security_groups  = [aws_security_group.ecs_sg.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.frontend_tg.arn
    container_name   = "taskflow-frontend"
    container_port   = 3000
  }

  depends_on = [
    aws_lb_listener.http
  ]

  tags = {
    Name        = "taskflow-frontend-service"
    Environment = "development"
    Project     = "TaskFlow"
  }
}


# --------------------------------------------------
# ECS Service - Backend
# --------------------------------------------------

resource "aws_ecs_service" "backend" {
  name            = "taskflow-backend-service"
  cluster         = aws_ecs_cluster.taskflow_cluster.id
  task_definition = aws_ecs_task_definition.backend.arn
  launch_type     = "FARGATE"

  desired_count = 1

  deployment_maximum_percent         = 200
  deployment_minimum_healthy_percent = 100

  health_check_grace_period_seconds = 60

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  network_configuration {
    subnets = [
      aws_subnet.public_a.id,
      aws_subnet.public_b.id
    ]

    security_groups  = [aws_security_group.ecs_sg.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend_tg.arn
    container_name   = "taskflow-backend"
    container_port   = 5000
  }

  depends_on = [
    aws_lb_listener.http,
    aws_lb_listener_rule.backend_api,
    aws_iam_role_policy.ecs_secrets_access
  ]

  tags = {
    Name        = "taskflow-backend-service"
    Environment = "development"
    Project     = "TaskFlow"
  }
}
