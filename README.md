# TaskFlow — Cloud-Native Task & Project Management Platform

\<p align="center">   \<strong>A Full-Stack Application | AWS Cloud Infrastructure | Docker | Terraform | CI/CD Automation\</strong> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Frontend-Next.js-black?logo=next.js](https://img.shields.io/badge/Frontend-Next.js-black?logo=next.js)" />   \<img src="[https://img.shields.io/badge/Backend-Flask-000000?logo=flask](https://img.shields.io/badge/Backend-Flask-000000?logo=flask)" />   \<img src="[https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql)" />   \<img src="[https://img.shields.io/badge/Container-Docker-2496ED?logo=docker](https://img.shields.io/badge/Container-Docker-2496ED?logo=docker)" />   \<img src="[https://img.shields.io/badge/Cloud-AWS-FF9900?logo=amazonaws](https://img.shields.io/badge/Cloud-AWS-FF9900?logo=amazonaws)" />   \<img src="[https://img.shields.io/badge/IaC-Terraform-844FBA?logo=terraform](https://img.shields.io/badge/IaC-Terraform-844FBA?logo=terraform)" />   \<img src="[https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=githubactions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=githubactions)" /> \</p>

---

## Overview

**TaskFlow** is a full-stack, cloud-native task and project management platform built to demonstrate the integration of modern application development with real-world cloud infrastructure and DevOps practices.

The application provides a centralized interface for managing projects and tasks, while its backend exposes RESTful APIs and persists application data in PostgreSQL.

Beyond application development, TaskFlow demonstrates an end-to-end AWS deployment architecture. Both frontend and backend applications are containerized using Docker, stored in Amazon Elastic Container Registry (ECR), and deployed independently using Amazon ECS with AWS Fargate.

The underlying infrastructure is provisioned using Terraform, while GitHub Actions automates application delivery through AWS OpenID Connect (OIDC) authentication.

The primary objective of this project is to demonstrate how an application can be developed, containerized, deployed, and continuously delivered using a structured cloud and DevOps workflow.

## Project Highlights

- Full-stack application built with Next.js, TypeScript, Flask, and PostgreSQL.
- RESTful API integration between frontend and backend.
- Project and task management with Create, Read, Update, and Delete (CRUD) operations.
- Docker-based containerization of frontend and backend services.
- AWS infrastructure provisioned using Terraform.
- Amazon ECS Fargate for managed container execution.
- Amazon ECR for Docker image storage and versioning.
- Amazon RDS for managed PostgreSQL database hosting.
- Application Load Balancer for application traffic distribution and API path-based routing.
- GitHub Actions for automated build and deployment workflows.
- AWS OIDC authentication to avoid storing long-lived AWS access keys in GitHub.
- Independent frontend and backend deployment pipelines using path-based change detection.

## Architecture

TaskFlow follows a multi-tier architecture in which the presentation layer, application layer, and database layer are separated.

### High-Level Architecture

```mermaid
flowchart TB
    USER["User / Browser"]

    subgraph GITHUB["Source Control & CI/CD"]
        GH["GitHub Repository"]
        GA["GitHub Actions"]
        OIDC["AWS OIDC Authentication"]
    end

    subgraph AWS["AWS Cloud — ap-south-1"]
        subgraph PUBLIC["Public Subnets"]
            ALB["Application Load Balancer"]
        end

        subgraph ECS["Amazon ECS — Fargate"]
            FE["Next.js Frontend Container<br/>Port 3000"]
            BE["Flask Backend Container<br/>Port 5000"]
        end

        subgraph STORAGE["Container Registry"]
            ECRFE["ECR Frontend Repository"]
            ECRBE["ECR Backend Repository"]
        end

        subgraph DATABASE["Private Database Subnets"]
            RDS[("Amazon RDS<br/>PostgreSQL")]
        end

        CW["Amazon CloudWatch Logs"]
        SM["AWS Secrets Manager"]
    end

    USER -->|"HTTP :80"| ALB
    ALB -->|"/"| FE
    ALB -->|"/api/*"| BE
    FE -->|"REST API requests"| ALB
    BE -->|"SQL :5432"| RDS

    GH --> GA
    GA --> OIDC
    OIDC -->|"Temporary AWS credentials"| GA
    GA -->|"Push images"| ECRFE
    GA -->|"Push images"| ECRBE
    ECRFE --> FE
    ECRBE --> BE

    BE --> CW
    FE --> CW
    SM -->|"Database credentials"| BE
```

### Request Flow

1. A user accesses TaskFlow through the Application Load Balancer.
2. The ALB forwards default application traffic to the Next.js frontend running on ECS Fargate.
3. The frontend sends API requests through the same ALB.
4. Requests matching `/api/*` are forwarded to the Flask backend target group.
5. The backend processes the request and interacts with PostgreSQL hosted on Amazon RDS.
6. The API response is returned to the frontend and displayed to the user.

### Network Architecture

The AWS infrastructure uses a custom Virtual Private Cloud (VPC) with CIDR block `10.0.0.0/16`.

The network is logically divided into three subnet tiers:

| Subnet        | CIDR         | Availability Zone | Purpose               |
| ------------- | ------------ | ----------------- | --------------------- |
| Public A      | 10.0.1.0/24  | ap-south-1a       | Public infrastructure |
| Public B      | 10.0.2.0/24  | ap-south-1b       | Public infrastructure |
| Private App A | 10.0.11.0/24 | ap-south-1a       | Application tier      |
| Private App B | 10.0.12.0/24 | ap-south-1b       | Application tier      |
| Private DB A  | 10.0.21.0/24 | ap-south-1a       | Database tier         |
| Private DB B  | 10.0.22.0/24 | ap-south-1b       | Database tier         |

The Application Load Balancer is deployed across public subnets. The RDS database is configured as non-public and uses private database subnets.

For this development deployment, ECS tasks use public subnets with public IP assignment to provide outbound access without introducing NAT Gateway costs. The ECS security group restricts inbound application traffic to the ALB security group.

**Security group communication:**

- Internet → ALB: HTTP port 80.
- ALB → Frontend: TCP port 3000.
- ALB → Backend: TCP port 5000.
- ECS → PostgreSQL: TCP port 5432.

## Technology Stack

| Layer                   | Technology                | Responsibility                           |
| ----------------------- | ------------------------- | ---------------------------------------- |
| Frontend                | Next.js                   | User interface and application rendering |
| Language                | TypeScript                | Frontend application development         |
| Styling                 | Tailwind CSS              | UI styling                               |
| Backend                 | Python / Flask            | Business logic and REST APIs             |
| Database                | PostgreSQL                | Persistent application data              |
| Containerization        | Docker                    | Application packaging                    |
| Container Registry      | Amazon ECR                | Docker image storage                     |
| Container Orchestration | Amazon ECS                | Container service management             |
| Compute                 | AWS Fargate               | Serverless container execution           |
| Load Balancing          | Application Load Balancer | Traffic distribution and path routing    |
| Database Hosting        | Amazon RDS                | Managed PostgreSQL                       |
| Infrastructure as Code  | Terraform                 | AWS infrastructure provisioning          |
| CI/CD                   | GitHub Actions            | Automated application delivery           |
| Authentication          | AWS IAM OIDC              | Temporary AWS credentials                |
| Monitoring              | Amazon CloudWatch         | Container logs                           |

## Application Features

### Project Management

- Create new projects.
- Retrieve existing projects.
- Update project information.
- Delete projects.
- Manage project-related information through the application interface.

### Task Management

- Create tasks.
- Retrieve task records.
- Update task information.
- Delete tasks.
- Associate task operations with the backend database.

### Dashboard

The dashboard provides a centralized interface for viewing and managing project information.

The frontend communicates with Flask REST APIs, while PostgreSQL provides persistent storage for application data.

## Backend API

The Flask backend exposes RESTful API endpoints for application functionality.

### API Endpoints

| Endpoint          | Purpose                |
| ----------------- | ---------------------- |
| `GET /api/health` | Backend health check   |
| `/api/projects/`  | Project API operations |
| `/api/tasks/`     | Task API operations    |

The project and task APIs support CRUD functionality through their respective HTTP methods.

The backend runs using Gunicorn as the production WSGI application server.

**Backend container configuration:**

- Container name: `taskflow-backend`
- Application port: `5000`
- WSGI entry point: `wsgi:app`
- Production server: Gunicorn
- Workers: 2

## AWS Infrastructure

TaskFlow uses Terraform to provision and manage its cloud infrastructure.

### 1. Amazon VPC

A custom VPC provides network isolation and defines the public, application, and database subnet architecture.

### 2. Application Load Balancer

An internet-facing Application Load Balancer acts as the single entry point for application traffic.

Listener rules forward:

- `/api/*` → Backend target group.
- Default requests → Frontend target group.

### 3. Amazon ECS and AWS Fargate

The application runs as two independent ECS services:

| ECS Service                 | Container         | Port |
| --------------------------- | ----------------- | ---- |
| `taskflow-frontend-service` | taskflow-frontend | 3000 |
| `taskflow-backend-service`  | taskflow-backend  | 5000 |

AWS Fargate manages the underlying container compute infrastructure without requiring manually managed EC2 container hosts.

### 4. Amazon ECR

Two independent ECR repositories store the application images:

- `taskflow-frontend`
- `taskflow-backend`

Images are tagged using Git commit SHA values to maintain traceability between source code and deployed versions. The `latest` tag is also maintained for convenience.

### 5. Amazon RDS

TaskFlow uses Amazon RDS PostgreSQL with:

- PostgreSQL engine version 16.
- Database name: `taskflow_db`.
- Database port: `5432`.
- Encrypted storage.
- Managed master user password.
- Private database connectivity.

Database credentials are managed through AWS Secrets Manager rather than hardcoded into application source code.

### 6. Amazon CloudWatch

Separate CloudWatch log groups collect application container logs:

- `/ecs/taskflow/frontend`
- `/ecs/taskflow/backend`

## Infrastructure as Code — Terraform

The AWS infrastructure is managed through Terraform.

Terraform provides a repeatable and version-controlled approach to defining cloud resources.

The infrastructure configuration covers:

- VPC and subnet creation.
- Internet Gateway and route tables.
- Security groups and network access rules.
- Application Load Balancer and target groups.
- ECS cluster and execution role.
- ECR repositories.
- RDS PostgreSQL instance.
- CloudWatch log groups.

### Terraform Commands

Run these commands from the Terraform directory:

```powershell
cd terraform
```

Initialize Terraform:

```powershell
terraform init
```

Validate configuration:

```powershell
terraform validate
```

Format configuration:

```powershell
terraform fmt -recursive
```

Review infrastructure changes:

```powershell
terraform plan
```

Apply infrastructure changes:

```powershell
terraform apply
```

**Important:** Terraform state files, variable files containing secrets, and saved plans should not be committed to Git.

Review the proposed plan carefully before applying infrastructure changes.

## Docker Containerization

Both application components are independently containerized.

### Backend

The backend Dockerfile uses a Python 3.13 slim base image and Gunicorn to serve the Flask application.

Build the backend image:

```powershell
docker build -t taskflow-backend:local ./backend
```

Run the backend container:

```powershell
docker run -p 5000:5000 taskflow-backend:local
```

### Frontend

The frontend Dockerfile uses a multi-stage build with Node.js 22 Alpine.

The production build uses Next.js and supplies the API base URL through a Docker build argument.

Build the frontend image:

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:5000/api `
  -t taskflow-frontend:local ./frontend
```

Run the frontend container:

```powershell
docker run -p 3000:3000 taskflow-frontend:local
```

### Local Development with Docker Compose

If using the root Docker Compose configuration, build and start the application services with:

```powershell
docker compose up --build
```

Stop the services:

```powershell
docker compose down
```

## CI/CD Pipeline — GitHub Actions

TaskFlow implements automated application delivery through GitHub Actions.

The workflow is defined in:

```text
.github/workflows/deploy.yml
```

The pipeline is triggered by:

- Push events to the `main` branch.
- Manual execution through GitHub Actions (`workflow_dispatch`).

### Pipeline Architecture

```mermaid
flowchart TD
    A["Developer pushes code to main"] --> B["GitHub Actions Trigger"]
    B --> C["Detect Changed Components"]

    C --> D{"Backend changed?"}
    C --> E{"Frontend changed?"}

    D -->|Yes| F["Backend Docker Build"]
    D -->|No| G["Skip Backend Deployment"]

    E -->|Yes| H["Frontend Docker Build"]
    E -->|No| I["Skip Frontend Deployment"]

    F --> J["Authenticate with AWS using OIDC"]
    H --> K["Authenticate with AWS using OIDC"]

    J --> L["Push Backend Image to ECR"]
    K --> M["Push Frontend Image to ECR"]

    L --> N["Update Backend ECS Task Definition"]
    M --> O["Update Frontend ECS Task Definition"]

    N --> P["Deploy Backend ECS Service"]
    O --> Q["Deploy Frontend ECS Service"]

    P --> R["Wait for ECS Service Stability"]
    Q --> R
```

### Pipeline Execution

**1. Change Detection**

The workflow uses `dorny/paths-filter` to identify changes in:

- `backend/**`
- `frontend/**`

This prevents unnecessary builds and deployments.

**2. AWS Authentication with OIDC**

GitHub Actions authenticates with AWS using OpenID Connect.

Instead of storing permanent AWS access keys in GitHub repository secrets, GitHub obtains temporary credentials by assuming the IAM role:

```text
TaskFlowGitHubActionsRole
```

The IAM trust relationship restricts role assumption to the TaskFlow repository and the `main` branch.

**3. Docker Image Build**

The appropriate application Docker image is built independently.

Each image receives two tags:

- Git commit SHA.
- `latest`.

**4. Push to Amazon ECR**

The generated image is authenticated and pushed to its corresponding ECR repository.

**5. ECS Task Definition Update**

The workflow retrieves the currently active ECS task definition, replaces the relevant container image, and registers a new task definition revision.

This approach preserves the existing task configuration, including environment variables, logging configuration, and secret references.

**6. ECS Service Deployment**

The relevant ECS service is updated with the new task definition.

The workflow waits for ECS service stability before completing the deployment job.

### Independent Deployment Strategy

| Change                  | Backend Pipeline | Frontend Pipeline |
| ----------------------- | ---------------- | ----------------- |
| Backend source changes  | Execute          | Skip              |
| Frontend source changes | Skip             | Execute           |
| Both components change  | Execute          | Execute           |
| Manual workflow trigger | Execute          | Execute           |

This reduces unnecessary deployments and keeps frontend and backend release processes independent.

## Repository Structure

```text
TaskFlow/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── app.py
│   ├── wsgi.py
│   └── ...
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── next.config.ts
│   ├── app/
│   ├── components/
│   ├── contexts/
│   ├── lib/
│   └── ...
│
├── terraform/
│   ├── main.tf
│   ├── ...
│   └── .gitignore
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

*The tree above illustrates the major project areas; individual filenames may vary as the codebase evolves.*

## Running the Project Locally

### Prerequisites

Install the following tools:

- Git
- Python 3.13+
- Node.js 22+
- npm
- Docker Desktop
- Docker Compose
- Terraform
- AWS CLI (for AWS operations)

### Clone the Repository

```powershell
git clone https://github.com/pratik650/TaskFlow.git
cd TaskFlow
```

### Backend Setup

Navigate to the backend:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate the environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Configure the required database environment variables:

```text
DB_HOST
DB_PORT
DB_NAME
DB_USER
DB_PASSWORD
```

Use your local PostgreSQL configuration for local development. Never commit actual database credentials.

Start the backend using the development entry point:

```powershell
python app.py
```

The backend is expected to be accessible at:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal and navigate to the frontend:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm ci
```

Create a local environment file named `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```powershell
npm run dev
```

Access the application:

```text
http://localhost:3000
```

## Deployment Information

The deployed AWS environment uses the following resources:

| Resource                | Configuration             |
| ----------------------- | ------------------------- |
| AWS Region              | ap-south-1                |
| ECS Cluster             | taskflow-cluster          |
| Frontend ECS Service    | taskflow-frontend-service |
| Backend ECS Service     | taskflow-backend-service  |
| Frontend ECR Repository | taskflow-frontend         |
| Backend ECR Repository  | taskflow-backend          |
| RDS Instance            | taskflow-postgres-db      |
| Database                | taskflow_db               |
| ALB                     | taskflow-alb              |

### Application URL

```text
http://taskflow-alb-1549958127.ap-south-1.elb.amazonaws.com
```

### Backend Health Check

```text
http://taskflow-alb-1549958127.ap-south-1.elb.amazonaws.com/api/health
```

The application currently uses HTTP. HTTPS, a custom domain, and production-grade network hardening are potential future improvements.

## Security Considerations

Security has been considered at both the infrastructure and deployment levels.

- Database credentials are managed through AWS Secrets Manager.
- RDS is configured as non-public.
- Database access is restricted to the ECS security group.
- Application containers receive traffic through the ALB.
- GitHub Actions uses OIDC-based temporary AWS credentials.
- The GitHub deployment IAM role has scoped ECR and ECS permissions.
- Terraform state and sensitive configuration files are excluded from version control.
- ECR image scanning on push is enabled.

For a production environment, additional improvements should include HTTPS through ACM, stricter outbound network rules, stronger database backup and deletion protection settings, and more comprehensive application monitoring.

## Engineering Decisions

A few important architectural decisions were made during implementation:

**Why ECS Fargate instead of managing EC2 instances?**

Fargate removes the need to manage the underlying container hosts. It allows the application to run as managed container workloads.

**Why Amazon ECR?**

ECR provides a managed and integrated container image registry for AWS deployments.

**Why Terraform?**

Terraform allows infrastructure to be defined declaratively, version-controlled, reviewed, and provisioned consistently.

**Why GitHub Actions?**

GitHub Actions integrates directly with the source repository and automates the build, image publishing, and deployment process.

**Why OIDC instead of AWS access keys?**

OIDC allows GitHub Actions to obtain short-lived AWS credentials without maintaining long-lived IAM user access keys in repository secrets.

**Why separate frontend and backend deployment jobs?**

Independent deployment jobs reduce unnecessary image builds and allow each application component to be released separately.

## Future Enhancements

Potential improvements for a more production-oriented deployment include:

- HTTPS configuration using AWS Certificate Manager.
- Custom domain integration using Amazon Route 53.
- Enhanced application and infrastructure monitoring.
- CloudWatch alarms and deployment notifications.
- Automated unit, integration, and API tests in CI.
- Docker image vulnerability and dependency scanning.
- ECS autoscaling and resource optimization.
- Automated database migration management.
- Terraform remote state management with locking.
- Blue/green or canary deployment strategies.
- Improved backup and disaster recovery configuration.

## Learning Outcomes

Building TaskFlow provides practical exposure to several important engineering domains:

**Application Development**

- Full-stack development.
- REST API design and integration.
- Database-backed CRUD operations.
- Frontend/backend separation.

**Cloud Engineering**

- AWS VPC networking.
- Subnet architecture and security groups.
- Load balancing and traffic routing.
- Managed databases and container compute.

**DevOps Engineering**

- Docker image creation and management.
- Infrastructure as Code using Terraform.
- Git-based version control.
- CI/CD workflow design.
- AWS IAM and OIDC authentication.
- Automated container deployments.

**System Design**

- Multi-tier architecture.
- Service separation.
- Network isolation.
- Container deployment lifecycle.
- Application delivery automation.

## Author & Repository

**Project:** TaskFlow — Cloud-Native Task & Project Management Platform

**GitHub:** [github.com/pratik650/TaskFlow](https://github.com/pratik650/TaskFlow)

Built as an end-to-end engineering project combining full-stack development, AWS cloud infrastructure, containerization, Infrastructure as Code, and CI/CD automation.

---

\<p align="center">   \<strong>TaskFlow — Build. Deploy. Automate. Scale.\</strong> \</p>
