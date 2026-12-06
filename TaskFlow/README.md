# TaskFlow — Task & Project Management Platform

A full-stack task and project management application built with **Next.js, TypeScript, Flask, PostgreSQL, and Docker**.

TaskFlow is being developed as an end-to-end Cloud and DevOps engineering project, with the goal of building a scalable, automated, secure, and production-ready application on AWS.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Current Features](#current-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Docker Setup](#docker-setup)
- [Backend API](#backend-api)
- [Environment Configuration](#environment-configuration)
- [Current Implementation Status](#current-implementation-status)
- [Upcoming Enhancements](#upcoming-enhancements)
- [Learning Objectives](#learning-objectives)

---

## Project Overview

TaskFlow is a full-stack web application designed to manage projects and their associated tasks through a centralized dashboard.

The application follows a frontend-backend architecture:

- **Frontend:** Provides the user interface and manages application state.
- **Backend:** Exposes REST APIs and handles business logic.
- **Database:** PostgreSQL stores application data.
- **Containerization:** Docker packages the frontend and backend into independent containers.
- **Orchestration:** Docker Compose manages the local application stack.

Beyond application development, TaskFlow serves as a practical implementation of modern DevOps and Cloud Engineering practices.

The long-term objective is to deploy and manage the application using AWS services, Infrastructure as Code, and automated CI/CD pipelines.

## Current Features

### Dashboard

- Centralized application dashboard.
- Project and task information retrieved through backend APIs.
- Project statistics and task overview.

### Project Management

- Create projects.
- Retrieve project information.
- Update existing projects.
- Delete projects.
- Persist project data in PostgreSQL.

### Task Management

- Create tasks.
- Retrieve task information.
- Update existing tasks.
- Delete tasks.
- Persist task data in PostgreSQL.

### Frontend

- Next.js application built with TypeScript.
- Component-based UI architecture.
- Shared application state through React Context.
- Separate application pages for Dashboard, Projects, Tasks, and Profile.
- Centralized API communication through the frontend API utility.

### Backend

- REST API development using Flask.
- Application Factory Pattern.
- Modular route organization using Flask Blueprints.
- Database integration using Flask-SQLAlchemy.
- Separate models for projects and tasks.
- CORS configuration for frontend-backend communication.
- Gunicorn as the production WSGI server.
- Health-check endpoint.

### Containerization

- Independent Docker images for frontend and backend.
- Multi-stage Docker build for the Next.js frontend.
- Lightweight Python base image for the Flask backend.
- Docker Compose configuration for managing both services.
- Environment-specific configuration for Docker execution.
- Container restart policies.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Python, Flask |
| API | REST |
| ORM | Flask-SQLAlchemy |
| Database | PostgreSQL |
| WSGI Server | Gunicorn |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| Version Control | Git |
| Repository Hosting | GitHub (planned connection) |
| CI/CD | GitHub Actions (planned) |
| Cloud Platform | AWS (planned) |
| Infrastructure as Code | Terraform (planned) |

---

## Architecture

### Current Local Architecture

The application currently uses a three-layer architecture.

```mermaid
flowchart TD
    U[User / Browser]

    subgraph Docker["Docker Environment"]
        F[Next.js Frontend<br/>Port 3000]
        B[Flask Backend<br/>Port 5000]
    end

    subgraph Host["Windows Host"]
        DB[(PostgreSQL Database<br/>taskflow_db)]
    end

    U -->|HTTP| F
    F -->|REST API| B
    B -->|Database Connection| DB
```

### Request Flow

1. The user interacts with the Next.js frontend.
2. The frontend sends HTTP requests to the Flask REST API.
3. Flask processes the requests and communicates with PostgreSQL.
4. PostgreSQL stores or retrieves the requested information.
5. The backend returns the response to the frontend.
6. The frontend updates the application interface.

### Docker Services

| Service | Container | Port |
|---|---|---|
| Frontend | taskflow-frontend | 3000 |
| Backend | taskflow-backend | 5000 |
| Database | Windows PostgreSQL service | 5432 |

**Note:** PostgreSQL currently runs directly on the Windows host rather than inside Docker. The backend container connects to it through `host.docker.internal`.

---

## Project Structure

```text
TaskFlow/
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── projects/
│   │   │   └── page.tsx
│   │   ├── tasks/
│   │   │   └── page.tsx
│   │   └── profile/
│   │       └── page.tsx
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   └── layout/
│   │
│   ├── contexts/
│   │   ├── ProjectContext.tsx
│   │   └── TaskContext.tsx
│   │
│   ├── lib/
│   │   └── api.ts
│   │
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── extensions.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── project.py
│   │   │   └── task.py
│   │   │
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── project_routes.py
│   │   │   └── task_routes.py
│   │   │
│   │   └── services/
│   │       └── __init__.py
│   │
│   ├── config/
│   ├── app.py
│   ├── wsgi.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.docker
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

**Note:** Local-only files such as `.env`, `.env.docker`, `.env.local`, `.venv`, `node_modules`, and `.next` are excluded from version control where applicable.

---

## Prerequisites

Install the following tools before running the application:

- [Git](https://git-scm.com/)
- [Python 3.13](https://www.python.org/)
- [Node.js 22](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Visual Studio Code](https://code.visualstudio.com/) (recommended)

Docker Desktop should be running before executing Docker commands.

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd TaskFlow
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend `.env` file with your PostgreSQL connection details.

Example:

```env
DATABASE_URL=postgresql://postgres:<YOUR_PASSWORD>@localhost:5432/taskflow_db
PORT=5000
FLASK_DEBUG=true
```

Start the Flask application:

```bash
python app.py
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm ci
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

---

## Docker Setup

TaskFlow uses Docker to package and run its frontend and backend independently.

### 1. Start Docker Desktop

Ensure Docker Desktop is running.

Verify the Docker installation:

```bash
docker --version
docker compose version
```

### 2. Configure Backend Environment

Create or update `backend/.env.docker`.

Example:

```env
DATABASE_URL=postgresql://postgres:<YOUR_PASSWORD>@host.docker.internal:5432/taskflow_db
PORT=5000
FLASK_DEBUG=false
```

Replace the database credentials with your local PostgreSQL configuration.

### 3. Build and Start Containers

From the project root directory:

```bash
docker compose up --build -d
```

This command:

- Builds the backend image.
- Builds the frontend image.
- Creates the application containers.
- Starts both services in detached mode.

### 4. Verify Running Containers

```bash
docker compose ps
```

### 5. View Container Logs

All services:

```bash
docker compose logs
```

Backend:

```bash
docker compose logs backend
```

Frontend:

```bash
docker compose logs frontend
```

Follow logs continuously:

```bash
docker compose logs -f
```

### 6. Stop the Application

```bash
docker compose down
```

To rebuild and restart after code changes:

```bash
docker compose up --build -d
```

### Application URLs

| Component | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend Health | http://localhost:5000/api/health |
| Projects API | http://localhost:5000/api/projects/ |
| Tasks API | http://localhost:5000/api/tasks/ |

---

## Backend API

The backend exposes REST endpoints for managing projects and tasks.

### Health Check

```http
GET /api/health
```

Used to verify backend availability.

### Projects

Base endpoint:

```text
/api/projects/
```

Supports project CRUD operations.

### Tasks

Base endpoint:

```text
/api/tasks/
```

Supports task CRUD operations.

The frontend communicates with these endpoints through a centralized API utility and shared React Context providers.

---

## Environment Configuration

TaskFlow uses environment variables to separate configuration from application code.

| File | Purpose |
|---|---|
| `backend/.env` | Backend local development configuration |
| `backend/.env.docker` | Backend configuration for Docker |
| `frontend/.env.local` | Frontend local development configuration |

**Security considerations:**

- Never commit environment files containing credentials.
- Never hardcode database passwords or AWS credentials.
- Use environment-specific configuration.
- Production secrets will be managed through AWS Secrets Manager in a future deployment phase.

---

## Current Implementation Status

The following milestones have been completed:

- [x] Initial Flask backend setup.
- [x] PostgreSQL database integration.
- [x] Project data models and REST APIs.
- [x] Task data models and REST APIs.
- [x] Frontend development using Next.js and TypeScript.
- [x] Project CRUD integration.
- [x] Task CRUD integration.
- [x] Dashboard and application pages.
- [x] Backend Dockerfile.
- [x] Frontend multi-stage Dockerfile.
- [x] Docker Compose configuration.
- [x] Backend and frontend container builds.
- [x] Local Dockerized application execution.
- [x] Application verification through Dockerized frontend.
- [x] Git initialization and initial project commit.
- [x] Dockerization milestone staged and committed locally.

---

## Upcoming Enhancements

The following capabilities are planned for future development. They are not yet implemented.

### Phase 1 — GitHub and CI/CD

- [ ] Connect the local repository to GitHub.
- [ ] Establish a clean `main` branch workflow.
- [ ] Configure GitHub Actions.
- [ ] Automate frontend and backend testing.
- [ ] Build Docker images automatically.
- [ ] Publish images to Amazon ECR.
- [ ] Implement automated deployment pipelines.

### Phase 2 — AWS Infrastructure

- [ ] Design a custom AWS VPC.
- [ ] Configure public and private subnets.
- [ ] Deploy the application using Amazon ECS with AWS Fargate.
- [ ] Configure Amazon ECR.
- [ ] Set up Application Load Balancer.
- [ ] Migrate PostgreSQL to Amazon RDS.
- [ ] Configure security groups and IAM roles.
- [ ] Store application secrets in AWS Secrets Manager.

### Phase 3 — Infrastructure as Code

- [ ] Implement infrastructure using Terraform.
- [ ] Manage infrastructure through reusable modules.
- [ ] Configure remote Terraform state.
- [ ] Automate infrastructure provisioning and updates.

### Phase 4 — Monitoring and Automation

- [ ] Integrate Amazon CloudWatch.
- [ ] Configure application and infrastructure monitoring.
- [ ] Implement centralized logging.
- [ ] Configure alarms and notifications.
- [ ] Explore AWS Lambda for event-driven automation.
- [ ] Implement automated recovery and deployment verification.

### Phase 5 — Security and Reliability

- [ ] Implement least-privilege IAM policies.
- [ ] Configure AWS CloudTrail.
- [ ] Explore AWS Config and GuardDuty.
- [ ] Implement secure network architecture.
- [ ] Add deployment health checks and rollback mechanisms.
- [ ] Improve application resilience and scalability.

---

## Learning Objectives

TaskFlow is intended to provide practical experience with:

- Full-stack application development.
- REST API design and database integration.
- Docker image creation and container management.
- Docker Compose orchestration.
- Git and GitHub workflows.
- CI/CD pipeline implementation.
- AWS networking and cloud infrastructure.
- Infrastructure as Code using Terraform.
- Container deployment using Amazon ECS and Fargate.
- Application monitoring, logging, security, and automation.

The project is being developed incrementally, with each phase building on the previous one.

---

## Project Philosophy

The goal is not simply to deploy an application on AWS.

The goal is to understand and implement the complete engineering lifecycle:

**Develop → Test → Build → Containerize → Deploy → Monitor → Secure → Automate → Scale**

TaskFlow is an evolving hands-on project focused on developing practical Cloud, DevOps, and Software Engineering expertise.